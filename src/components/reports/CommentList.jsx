import React from 'react';
import { MessageSquare, Loader2, User } from 'lucide-react';
import { useComments } from '../../hooks/useComments';

const formatDate = (ts) =>
  new Date(ts).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

export const CommentList = ({ reportId }) => {
  const { comments, loading, error } = useComments(reportId);

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-4 text-slate-500 text-sm">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading comments...
      </div>
    );
  }

  if (error) {
    return <p className="text-rose-400 text-xs py-2">Failed to load comments.</p>;
  }

  if (comments.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <MessageSquare className="w-8 h-8 text-slate-700" />
        <p className="text-xs text-slate-600">No comments yet. Be the first to add context.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {comments.map(comment => (
        <div key={comment.id} className="flex gap-3">
          {/* Avatar */}
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500/30 to-teal-600/30 border border-emerald-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <User className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          {/* Bubble */}
          <div className="flex-1 bg-slate-900/60 border border-slate-800 rounded-2xl rounded-tl-sm px-3.5 py-2.5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-slate-300">
                {comment.profiles?.name || 'Anonymous Resident'}
              </span>
              <span className="text-xs text-slate-600">{formatDate(comment.created_at)}</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">{comment.comment}</p>
            {comment.image_url && (
              <img
                src={comment.image_url}
                alt="comment attachment"
                className="mt-2 rounded-xl max-h-48 object-cover border border-slate-800"
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
