export interface Testimonial {
    user: string;
    comment: string;
}

export interface SocialLink {
    platform: 'TikTok' | 'YouTube' | 'X';
    url: string;
}

export interface TikTokVideo {
    id: string;
    cite: string;
}

// Fix: Add CommunityUser type for Supabase community_users table data.
export interface CommunityUser {
    id: string;
    created_at: string;
    tiktok_username: string;
}

// Fix: Add Comment type for Supabase comments table data.
export interface Comment {
    id: number;
    created_at: string;
    user_id: string;
    parent_comment_id: number | null;
    commenter_name: string;
    content: string;
    replies?: Comment[];
}
