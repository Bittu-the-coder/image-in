import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

// Create board
export const create = mutation({
  args: {
    orgId: v.string(),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    console.log('Identity:', identity);
    console.log('Args:', args);
    if (!identity) throw new Error('Unauthorized');

    const boardId = await ctx.db.insert('boards', {
      title: args.title,
      orgId: args.orgId,
      authorId: identity.subject,
      authorName: identity.name || 'Anonymous',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return boardId;
  },
});

// Get boards for organization
export const get = query({
  args: {
    orgId: v.string(),
    search: v.optional(v.string()),
    favorites: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    let boards = await ctx.db
      .query('boards')
      .withIndex('by_org', q => q.eq('orgId', args.orgId))
      .order('desc')
      .collect();

    // Filter by search
    if (args.search) {
      boards = boards.filter(board =>
        board.title.toLowerCase().includes(args.search!.toLowerCase())
      );
    }

    // Filter favorites
    if (args.favorites) {
      const favorites = await ctx.db
        .query('userFavorites')
        .withIndex('by_user_org', q =>
          q.eq('userId', identity.subject).eq('orgId', args.orgId)
        )
        .collect();

      const favoriteBoardIds = new Set(favorites.map(f => f.boardId));
      boards = boards.filter(board => favoriteBoardIds.has(board._id));
    }

    // Add isFavorite flag
    const favorites = await ctx.db
      .query('userFavorites')
      .withIndex('by_user', q => q.eq('userId', identity.subject))
      .collect();

    const favoriteBoardIds = new Set(favorites.map(f => f.boardId));

    return boards.map(board => ({
      ...board,
      isFavorite: favoriteBoardIds.has(board._id),
    }));
  },
});

// Get single board
export const getBoard = query({
  args: { id: v.id('boards') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Update board
export const update = mutation({
  args: {
    id: v.id('boards'),
    title: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Unauthorized');

    const board = await ctx.db.get(args.id);
    if (!board) throw new Error('Board not found');

    await ctx.db.patch(args.id, {
      title: args.title,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

// Delete board
export const remove = mutation({
  args: { id: v.id('boards') },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Unauthorized');

    const board = await ctx.db.get(args.id);
    if (!board) throw new Error('Board not found');

    // Delete all favorites for this board
    const favorites = await ctx.db
      .query('userFavorites')
      .withIndex('by_board', q => q.eq('boardId', args.id))
      .collect();

    for (const favorite of favorites) {
      await ctx.db.delete(favorite._id);
    }

    await ctx.db.delete(args.id);
  },
});

// Toggle favorite
export const toggleFavorite = mutation({
  args: {
    boardId: v.id('boards'),
    orgId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Unauthorized');

    const existing = await ctx.db
      .query('userFavorites')
      .withIndex('by_user_board', q =>
        q.eq('userId', identity.subject).eq('boardId', args.boardId)
      )
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
      return { isFavorite: false };
    } else {
      await ctx.db.insert('userFavorites', {
        userId: identity.subject,
        boardId: args.boardId,
        orgId: args.orgId,
      });
      return { isFavorite: true };
    }
  },
});
