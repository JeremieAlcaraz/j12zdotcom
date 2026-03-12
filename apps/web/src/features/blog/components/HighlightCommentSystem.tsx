import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

export interface Comment {
    id: string;
    quote: string;
    text: string;
    yPosition: number;
    author: string;
    date: string;
    avatar: string;
}

export const HighlightableArticle: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [selection, setSelection] = useState<{ text: string, quote: string, x: number, y: number, range: Range } | null>(null);
    const [isCommenting, setIsCommenting] = useState(false);
    const [newCommentText, setNewCommentText] = useState("");
    const articleRef = useRef<HTMLDivElement>(null);

    // Handle text selection
    useEffect(() => {
        const handleMouseUp = (e: MouseEvent) => {
            if (isCommenting) return;
            
            // Small delay to allow selection to complete
            setTimeout(() => {
                const sel = window.getSelection();
                if (sel && sel.toString().trim().length > 0) {
                    const range = sel.getRangeAt(0);
                    const rect = range.getBoundingClientRect();
                    
                    if (articleRef.current && articleRef.current.contains(range.commonAncestorContainer)) {
                        const containerRect = articleRef.current.getBoundingClientRect();
                        setSelection({
                            text: sel.toString().trim(),
                            quote: sel.toString().trim(),
                            x: rect.left + rect.width / 2 - containerRect.left,
                            y: rect.top - containerRect.top - 10, // slightly above
                            range: range
                        });
                    }
                }
            }, 10);
        };

        document.addEventListener('mouseup', handleMouseUp);
        return () => document.removeEventListener('mouseup', handleMouseUp);
    }, [isCommenting]);

    // Clear selection when clicking outside
    useEffect(() => {
        const handleMouseDown = (e: MouseEvent) => {
            if (selection && !isCommenting) {
                const target = e.target as HTMLElement;
                if (!target.closest('.highlight-popup')) {
                    setSelection(null);
                }
            }
        };
        document.addEventListener('mousedown', handleMouseDown);
        return () => document.removeEventListener('mousedown', handleMouseDown);
    }, [selection, isCommenting]);

    const handleAddComment = () => {
        setIsCommenting(true);
    };

    const submitComment = () => {
        if (selection && newCommentText.trim()) {
            const newComment: Comment = {
                id: Date.now().toString(),
                quote: selection.text,
                text: newCommentText,
                yPosition: selection.y + 20, // Adjust to be near the text
                author: "Vous",
                date: "À l'instant",
                avatar: "https://picsum.photos/100/100?random=1"
            };
            setComments([...comments, newComment]);
            setSelection(null);
            setIsCommenting(false);
            setNewCommentText("");
            window.getSelection()?.removeAllRanges();
        }
    };

    const cancelComment = () => {
        setIsCommenting(false);
        setSelection(null);
        setNewCommentText("");
        window.getSelection()?.removeAllRanges();
    };

    return (
        <div className="relative flex justify-center w-full">
            <div ref={articleRef} className="w-full max-w-3xl relative">
                {children}
                <CommentSection comments={comments} />
            </div>

            {/* Gutter for Comments (Right side) */}
            <div className="hidden xl:block absolute top-0 right-0 w-16 h-full pointer-events-none transform translate-x-full">
                {comments.map(comment => (
                    <GutterComment key={comment.id} comment={comment} />
                ))}
            </div>

            {/* Selection Popup */}
            {selection && !isCommenting && (
                <div 
                    className="highlight-popup absolute z-50 transform -translate-x-1/2 -translate-y-full pb-2 animate-fade-in"
                    style={{ left: selection.x, top: selection.y }}
                >
                    <button 
                        onClick={handleAddComment}
                        className="bg-slate-800 text-white px-4 py-2 rounded-full shadow-xl flex items-center gap-2 text-sm hover:bg-slate-700 transition-colors"
                    >
                        <MessageCircle size={16} />
                        Commenter
                    </button>
                    {/* Little triangle pointing down */}
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-slate-800"></div>
                </div>
            )}

            {/* Comment Input Modal/Popover */}
            {isCommenting && selection && (
                <div 
                    className="highlight-popup absolute z-50 transform -translate-x-1/2 mt-4 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 p-4 animate-fade-in"
                    style={{ left: selection.x, top: selection.y }}
                >
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-xs font-bold text-skysoft-500 uppercase tracking-widest">Nouveau commentaire</span>
                        <button onClick={cancelComment} className="text-slate-400 hover:text-slate-600"><X size={16}/></button>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl mb-4 text-sm text-slate-500 italic border-l-2 border-skysoft-300 line-clamp-3">
                        "{selection.quote}"
                    </div>
                    <textarea 
                        autoFocus
                        value={newCommentText}
                        onChange={e => setNewCommentText(e.target.value)}
                        placeholder="Partagez votre pensée douce..."
                        className="w-full h-24 bg-transparent resize-none focus:outline-none text-slate-700 text-sm mb-3"
                    />
                    <div className="flex justify-end">
                        <button 
                            onClick={submitComment}
                            disabled={!newCommentText.trim()}
                            className="bg-skysoft-400 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-skysoft-500 transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                            <Send size={14} />
                            Publier
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const GutterComment: React.FC<{ comment: Comment }> = ({ comment }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div 
            className="absolute left-8 pointer-events-auto flex items-start justify-start group z-40"
            style={{ top: comment.yPosition }}
        >
            {/* The Bubble */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-10 h-10 rounded-full bg-white shadow-md border border-slate-100 flex items-center justify-center text-skysoft-400 hover:bg-skysoft-50 transition-colors relative z-10"
            >
                <MessageCircle size={18} />
            </button>

            {/* The Expanded Comment */}
            <div 
                className={`absolute left-12 top-0 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 transition-all duration-300 origin-top-left ${isOpen ? 'scale-100 opacity-100 visible' : 'scale-95 opacity-0 invisible'}`}
            >
                <div className="flex items-center gap-2 mb-2">
                    <img src={comment.avatar} alt={comment.author} className="w-6 h-6 rounded-full" />
                    <span className="text-xs font-bold text-slate-700">{comment.author}</span>
                    <span className="text-xs text-slate-400 ml-auto">{comment.date}</span>
                </div>
                <p className="text-sm text-slate-600 mb-3">{comment.text}</p>
                <div className="bg-slate-50 p-2 rounded-lg text-xs text-slate-500 italic border-l-2 border-slate-300 line-clamp-2">
                    "{comment.quote}"
                </div>
            </div>
        </div>
    );
};

export const CommentSection: React.FC<{ comments: Comment[] }> = ({ comments }) => {
    return (
        <div className="mt-24 border-t border-slate-100 pt-12">
            <h3 className="font-serif text-2xl text-slate-800 font-bold mb-8 flex items-center gap-2">
                <MessageCircle className="text-skysoft-400" />
                Pensées Partagées ({comments.length})
            </h3>
            {comments.length === 0 ? (
                <p className="text-slate-500 italic text-center py-8 bg-slate-50 rounded-2xl">
                    Soyez le premier à partager une pensée douce. Surlignez n'importe quel texte pour commenter.
                </p>
            ) : (
                <div className="space-y-6">
                    {comments.map(comment => (
                        <div key={comment.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                            <div className="flex items-center gap-3 mb-4">
                                <img src={comment.avatar} alt={comment.author} className="w-8 h-8 rounded-full" />
                                <div>
                                    <div className="text-sm font-bold text-slate-700">{comment.author}</div>
                                    <div className="text-xs text-slate-400">{comment.date}</div>
                                </div>
                            </div>
                            <p className="text-slate-700 mb-4">{comment.text}</p>
                            <div className="bg-slate-50 p-4 rounded-xl text-sm text-slate-500 italic border-l-2 border-skysoft-300">
                                "{comment.quote}"
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
