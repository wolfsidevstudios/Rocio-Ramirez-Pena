import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabase';
import type { CommunityUser, Comment as CommentType } from '../types';
import { v4 as uuidv4 } from 'uuid';

const getSessionId = () => {
    let sessionId = localStorage.getItem('sessionId');
    if (!sessionId) {
        sessionId = uuidv4();
        localStorage.setItem('sessionId', sessionId);
    }
    return sessionId;
};

const Comment: React.FC<{ comment: CommentType; userId: string; onReply: () => void; }> = ({ comment, userId, onReply }) => {
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [replyName, setReplyName] = useState('');
    const [replyContent, setReplyContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleReplySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!replyName.trim() || !replyContent.trim() || isSubmitting) return;

        setIsSubmitting(true);
        const { error } = await supabase.from('comments').insert({
            user_id: userId,
            parent_comment_id: comment.id,
            commenter_name: replyName,
            content: replyContent
        });
        if (error) {
            console.error("Error submitting reply:", error);
            alert('Hubo un error al enviar tu respuesta.');
        } else {
            setReplyName('');
            setReplyContent('');
            setShowReplyForm(false);
            onReply();
        }
        setIsSubmitting(false);
    };
    
    return (
        <div className="flex space-x-3">
            <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-accent-pink to-accent-purple flex items-center justify-center text-white font-bold text-sm">
                    {comment.commenter_name.charAt(0).toUpperCase()}
                </div>
            </div>
            <div className="flex-1">
                <div className="bg-slate-100 rounded-xl p-3">
                    <p className="font-semibold text-slate-800 text-sm">{comment.commenter_name}</p>
                    <p className="text-slate-600 text-sm">{comment.content}</p>
                </div>
                <div className="pl-3 mt-1">
                    <button onClick={() => setShowReplyForm(!showReplyForm)} className="text-xs font-bold text-slate-500 hover:text-accent-pink">
                        {showReplyForm ? 'Cancelar' : 'Responder'}
                    </button>
                </div>
                {showReplyForm && (
                    <form onSubmit={handleReplySubmit} className="mt-2 pl-3 animate-fade-in">
                        <input type="text" value={replyName} onChange={e => setReplyName(e.target.value)} placeholder="Tu nombre" required className="w-full mb-2 px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-purple" />
                        <textarea value={replyContent} onChange={e => setReplyContent(e.target.value)} placeholder="Escribe una respuesta..." required rows={2} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-purple"></textarea>
                        <button type="submit" disabled={isSubmitting} className="mt-2 px-3 py-1 bg-slate-800 text-white text-xs font-bold rounded-full hover:bg-slate-900 disabled:opacity-50">
                            {isSubmitting ? 'Enviando...' : 'Publicar'}
                        </button>
                    </form>
                )}
                {comment.replies && comment.replies.length > 0 && (
                     <div className="mt-3 space-y-3">
                        {comment.replies.map(reply => <Comment key={reply.id} comment={reply} userId={userId} onReply={onReply} />)}
                    </div>
                )}
            </div>
        </div>
    );
}


const Community: React.FC = () => {
    const [username, setUsername] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [featuredUser, setFeaturedUser] = useState<CommunityUser | null>(null);
    const [comments, setComments] = useState<CommentType[]>([]);
    const [likes, setLikes] = useState(0);
    const [hasLiked, setHasLiked] = useState(false);

    const [commentName, setCommentName] = useState('');
    const [commentContent, setCommentContent] = useState('');
    const [isSubmittingComment, setIsSubmittingComment] = useState(false);

    const fetchFeaturedUser = useCallback(async () => {
        const { data, error } = await supabase
            .from('community_users')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(1)
            .single();
        
        if (error && error.code !== 'PGRST116') { // Ignore "exact one row" error if table is empty
             console.error('Error fetching user:', error);
        } else {
            setFeaturedUser(data);
        }
    }, []);

    const fetchComments = useCallback(async (userId: string) => {
        const { data, error } = await supabase
            .from('comments')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: true });
        
        if (error) {
            console.error('Error fetching comments:', error);
        } else {
            // Build comment tree
            const commentMap: { [key: number]: CommentType } = {};
            data.forEach(comment => {
                comment.replies = [];
                commentMap[comment.id] = comment;
            });

            const tree: CommentType[] = [];
            data.forEach(comment => {
                if (comment.parent_comment_id && commentMap[comment.parent_comment_id]) {
                    commentMap[comment.parent_comment_id].replies?.push(comment);
                } else {
                    tree.push(comment);
                }
            });
            setComments(tree);
        }
    }, []);

    const fetchLikes = useCallback(async (userId: string) => {
        const sessionId = getSessionId();
        const { count, error } = await supabase
            .from('likes')
            .select('*', { count: 'exact' })
            .eq('user_id', userId);
        
        const { data: userLike, error: userLikeError } = await supabase
            .from('likes')
            .select('id')
            .eq('user_id', userId)
            .eq('session_id', sessionId)
            .limit(1)
            .single();

        if (error || userLikeError && userLikeError.code !== 'PGRST116') {
            console.error('Error fetching likes:', error || userLikeError);
        } else {
            setLikes(count ?? 0);
            setHasLiked(!!userLike);
        }
    }, []);

    useEffect(() => {
        fetchFeaturedUser();
    }, [fetchFeaturedUser]);

    useEffect(() => {
        if (featuredUser) {
            fetchComments(featuredUser.id);
            fetchLikes(featuredUser.id);
        }
    }, [featuredUser, fetchComments, fetchLikes]);

    const handleUserSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username.trim() || isSubmitting) return;

        setIsSubmitting(true);
        const cleanUsername = username.startsWith('@') ? username.substring(1) : username;
        const { error } = await supabase.from('community_users').insert({ tiktok_username: cleanUsername });

        if (error) {
            console.error("Error submitting username:", error);
            if (error.code === '23505') { // unique constraint violation
                alert('¡Este usuario ya ha sido añadido!');
            } else {
                alert('Hubo un error al añadir el usuario.');
            }
        } else {
            setUsername('');
            fetchFeaturedUser(); // Refresh user
        }
        setIsSubmitting(false);
    };

    const handleLike = async () => {
        if (!featuredUser || hasLiked) return;
        setHasLiked(true);
        setLikes(prev => prev + 1);

        const { error } = await supabase.from('likes').insert({
            user_id: featuredUser.id,
            session_id: getSessionId(),
        });
        if (error) {
            console.error("Error liking:", error);
            setHasLiked(false);
            setLikes(prev => prev - 1);
        }
    };
    
    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentName.trim() || !commentContent.trim() || isSubmittingComment || !featuredUser) return;
        
        setIsSubmittingComment(true);
        const { error } = await supabase.from('comments').insert({
            user_id: featuredUser.id,
            commenter_name: commentName,
            content: commentContent
        });

        if (error) {
            console.error("Error submitting comment:", error);
            alert('Hubo un error al publicar tu comentario.');
        } else {
            setCommentName('');
            setCommentContent('');
            fetchComments(featuredUser.id);
        }
        setIsSubmittingComment(false);
    }

    return (
        <div className="w-full max-w-2xl mx-auto text-left animate-fade-in" style={{animationDelay: '200ms'}}>
            <div className="bg-white/50 backdrop-blur-sm border border-slate-200/50 rounded-2xl shadow-lg p-6 mb-8">
                <h2 className="text-2xl font-bold text-slate-800 mb-2">¡Aparece en la página!</h2>
                <p className="text-slate-600 mb-4">Añade tu usuario de TikTok y sé el próximo en aparecer en la comunidad.</p>
                <form onSubmit={handleUserSubmit}>
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="@tu_usuario"
                            required
                            className="flex-grow px-4 py-2 border border-slate-300 rounded-full focus:outline-none focus:ring-2 focus:ring-accent-purple"
                        />
                        <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-slate-800 text-white font-bold rounded-full hover:bg-slate-900 disabled:opacity-50 transition-colors">
                            {isSubmitting ? 'Enviando...' : 'Añadir'}
                        </button>
                    </div>
                </form>
            </div>
            
            {featuredUser ? (
                <div className="space-y-6">
                    <div className="bg-white/50 backdrop-blur-sm border border-slate-200/50 rounded-2xl shadow-lg p-6">
                        <p className="text-sm font-bold text-accent-pink mb-2">Usuario de la Comunidad</p>
                        <a href={`https://www.tiktok.com/@${featuredUser.tiktok_username}`} target="_blank" rel="noopener noreferrer" className="text-3xl font-bold text-slate-800 hover:underline">@{featuredUser.tiktok_username}</a>
                        
                        <div className="mt-4 pt-4 border-t border-slate-200 flex items-center space-x-6">
                            <button onClick={handleLike} disabled={hasLiked} className="flex items-center space-x-2 text-slate-600 font-semibold disabled:cursor-not-allowed group">
                                <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 transition-all ${hasLiked ? 'text-red-500 fill-current' : 'text-slate-400 group-hover:text-red-500'}`} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                                </svg>
                                <span>{likes}</span>
                            </button>
                             <div className="flex items-center space-x-2 text-slate-600 font-semibold">
                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                <span>{comments.reduce((acc, c) => acc + 1 + (c.replies?.length ?? 0), 0)}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white/50 backdrop-blur-sm border border-slate-200/50 rounded-2xl shadow-lg p-6">
                         <h3 className="text-xl font-bold text-slate-800 mb-4">Comentarios</h3>
                         <form onSubmit={handleCommentSubmit} className="mb-6">
                            <input type="text" value={commentName} onChange={e => setCommentName(e.target.value)} placeholder="Tu nombre" required className="w-full mb-2 px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-purple" />
                            <textarea value={commentContent} onChange={e => setCommentContent(e.target.value)} placeholder="Escribe un comentario..." required rows={3} className="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent-purple"></textarea>
                            <button type="submit" disabled={isSubmittingComment} className="mt-2 px-5 py-2 bg-slate-800 text-white font-bold rounded-full hover:bg-slate-900 disabled:opacity-50 transition-colors">
                                {isSubmittingComment ? 'Publicando...' : 'Publicar'}
                            </button>
                         </form>
                         
                         <div className="space-y-4">
                            {comments.length > 0 ? (
                                comments.map(comment => <Comment key={comment.id} comment={comment} userId={featuredUser.id} onReply={() => fetchComments(featuredUser.id)}/>)
                            ) : (
                                <p className="text-slate-500 text-center py-4">Sé el primero en comentar.</p>
                            )}
                         </div>
                    </div>
                </div>
            ) : (
                <div className="text-center py-10">
                    <p className="text-slate-500">Aún no hay usuarios en la comunidad. ¡Sé el primero!</p>
                </div>
            )}
        </div>
    );
};

export default Community;
