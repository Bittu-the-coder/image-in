import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  boards: defineTable({
    title: v.string(),
    orgId: v.string(), // Clerk organization ID
    authorId: v.string(), // Clerk user ID
    authorName: v.string(),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index('by_org', ['orgId'])
    .index('by_org_created', ['orgId', 'createdAt'])
    .index('by_author', ['authorId']),

  userFavorites: defineTable({
    userId: v.string(), // Clerk user ID
    boardId: v.id('boards'),
    orgId: v.string(), // Clerk organization ID
  })
    .index('by_user', ['userId'])
    .index('by_board', ['boardId'])
    .index('by_user_board', ['userId', 'boardId'])
    .index('by_user_org', ['userId', 'orgId']),
});
