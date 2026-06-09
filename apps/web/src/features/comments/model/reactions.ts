export const COMMENT_REACTION_EMOJIS = ['like', 'love', 'haha', 'wow', 'support'] as const

export type CommentReactionEmoji = (typeof COMMENT_REACTION_EMOJIS)[number]

export const COMMENT_REACTIONS: ReadonlyArray<{
  id: CommentReactionEmoji
  label: string
  imageSrc: string
}> = [
  {
    id: 'like',
    label: 'J’aime',
    imageSrc: '/images/reactions/todoux/like.webp',
  },
  {
    id: 'love',
    label: 'J’adore',
    imageSrc: '/images/reactions/todoux/love.webp',
  },
  {
    id: 'haha',
    label: 'Haha',
    imageSrc: '/images/reactions/todoux/haha.webp',
  },
  {
    id: 'wow',
    label: 'Wow',
    imageSrc: '/images/reactions/todoux/wow.webp',
  },
  {
    id: 'support',
    label: 'Soutien',
    imageSrc: '/images/reactions/todoux/support.webp',
  },
]

export function isCommentReactionEmoji(value: string): value is CommentReactionEmoji {
  return COMMENT_REACTION_EMOJIS.includes(value as CommentReactionEmoji)
}

export function getCommentReactionMeta(emoji: CommentReactionEmoji) {
  return COMMENT_REACTIONS.find(reaction => reaction.id === emoji)
}
