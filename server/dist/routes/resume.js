"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const upload_1 = require("../middlewares/upload");
const openaiService_1 = require("../services/openaiService");
const auth_1 = require("../middlewares/auth");
const prisma_1 = require("../lib/prisma");
const router = (0, express_1.Router)();
const getErrorMessage = (error) => error instanceof Error ? error.message : 'Unexpected error';
const getParam = (value) => Array.isArray(value) ? value[0] : value;
const slugify = (value) => value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
const getAuthProfile = (req) => {
    const claims = req.auth?.sessionClaims ?? req.auth?.claims;
    const email = claims?.email ??
        claims?.primaryEmailAddress?.emailAddress ??
        claims?.emailAddress ??
        `${req.auth?.userId}@clerk.local`;
    const name = claims?.name ??
        [claims?.firstName, claims?.lastName].filter(Boolean).join(' ') ??
        undefined;
    return {
        clerkId: req.auth?.userId,
        email,
        name: name || undefined
    };
};
const getOrCreateUser = async (req) => {
    const profile = getAuthProfile(req);
    if (profile.clerkId) {
        return prisma_1.prisma.user.upsert({
            where: { clerkId: profile.clerkId },
            update: {
                email: profile.email,
                name: profile.name
            },
            create: {
                clerkId: profile.clerkId,
                email: profile.email,
                name: profile.name
            }
        });
    }
    throw new Error('Authenticated user is required.');
};
const ensurePortfolioOwner = async (portfolioId, userId) => {
    const portfolio = await prisma_1.prisma.portfolio.findUnique({ where: { id: portfolioId } });
    if (!portfolio) {
        return { status: 404, portfolio: null };
    }
    if (portfolio.userId !== userId) {
        return { status: 403, portfolio: null };
    }
    return { status: 200, portfolio };
};
router.post('/upload', auth_1.requireAuth, upload_1.upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No PDF file uploaded.' });
        }
        // 1. Extract and Parse Data via OpenAI
        const extractedData = await (0, openaiService_1.parsePdfAndExtractData)(req.file.buffer);
        // 2. Resolve the authenticated owner
        const user = await getOrCreateUser(req);
        const baseSlug = slugify(extractedData.name || user.name || 'portfolio');
        const slug = `${baseSlug || 'portfolio'}-${Date.now()}`;
        // 3. Save to Database
        const portfolio = await prisma_1.prisma.portfolio.create({
            data: {
                slug,
                data: extractedData,
                userId: user.id
            }
        });
        res.status(200).json({
            message: 'Resume parsed and portfolio created successfully',
            portfolio
        });
    }
    catch (error) {
        console.error('Error processing resume:', error);
        res.status(500).json({
            error: 'An error occurred while processing the resume.',
            details: getErrorMessage(error)
        });
    }
});
router.get('/portfolio/:id', auth_1.requireAuth, async (req, res) => {
    try {
        const id = getParam(req.params.id);
        if (!id) {
            return res.status(400).json({ error: 'Portfolio id is required.' });
        }
        const user = await getOrCreateUser(req);
        const owned = await ensurePortfolioOwner(id, user.id);
        if (owned.status !== 200) {
            return res.status(owned.status).json({
                error: owned.status === 404 ? 'Portfolio not found.' : 'Unauthorized.'
            });
        }
        res.status(200).json({ portfolio: owned.portfolio });
    }
    catch (error) {
        console.error('Error fetching portfolio:', error);
        res.status(500).json({
            error: 'An error occurred while fetching the portfolio.',
            details: getErrorMessage(error)
        });
    }
});
router.put('/portfolio/:id/theme', auth_1.requireAuth, async (req, res) => {
    try {
        const id = getParam(req.params.id);
        const { theme } = req.body;
        if (!id) {
            return res.status(400).json({ error: 'Portfolio id is required.' });
        }
        if (!theme || !['minimalist', 'cyberpunk'].includes(theme)) {
            return res.status(400).json({ error: 'Theme is required.' });
        }
        const user = await getOrCreateUser(req);
        const owned = await ensurePortfolioOwner(id, user.id);
        if (owned.status !== 200) {
            return res.status(owned.status).json({
                error: owned.status === 404 ? 'Portfolio not found.' : 'Unauthorized.'
            });
        }
        const portfolio = await prisma_1.prisma.portfolio.update({
            where: { id },
            data: { theme }
        });
        res.status(200).json({
            message: 'Theme updated successfully',
            portfolio
        });
    }
    catch (error) {
        console.error('Error updating theme:', error);
        res.status(500).json({
            error: 'An error occurred while updating the theme.',
            details: getErrorMessage(error)
        });
    }
});
router.get('/portfolio/slug/:slug', async (req, res) => {
    try {
        const slug = getParam(req.params.slug);
        if (!slug) {
            return res.status(400).json({ error: 'Portfolio slug is required.' });
        }
        const portfolio = await prisma_1.prisma.portfolio.findUnique({
            where: { slug }
        });
        if (!portfolio) {
            return res.status(404).json({ error: 'Portfolio not found.' });
        }
        res.status(200).json({ portfolio });
    }
    catch (error) {
        console.error('Error fetching portfolio:', error);
        res.status(500).json({
            error: 'An error occurred while fetching the portfolio.',
            details: getErrorMessage(error)
        });
    }
});
router.get('/portfolio/domain/:domain', async (req, res) => {
    try {
        const domain = getParam(req.params.domain);
        if (!domain) {
            return res.status(400).json({ error: 'Domain is required.' });
        }
        const portfolio = await prisma_1.prisma.portfolio.findUnique({
            where: { customDomain: domain.toLowerCase() },
            select: { slug: true }
        });
        if (!portfolio) {
            return res.status(404).json({ error: 'Domain mapping not found.' });
        }
        res.status(200).json(portfolio);
    }
    catch (error) {
        console.error('Error fetching domain mapping:', error);
        res.status(500).json({
            error: 'An error occurred while fetching the domain mapping.',
            details: getErrorMessage(error)
        });
    }
});
router.put('/portfolio/:id/data', auth_1.requireAuth, async (req, res) => {
    try {
        const id = getParam(req.params.id);
        const { data } = req.body;
        if (!id) {
            return res.status(400).json({ error: 'Portfolio id is required.' });
        }
        if (!data) {
            return res.status(400).json({ error: 'Data payload is required.' });
        }
        const user = await getOrCreateUser(req);
        const owned = await ensurePortfolioOwner(id, user.id);
        if (owned.status !== 200) {
            return res.status(owned.status).json({
                error: owned.status === 404 ? 'Portfolio not found.' : 'Unauthorized.'
            });
        }
        const portfolio = await prisma_1.prisma.portfolio.update({
            where: { id },
            data: { data }
        });
        res.status(200).json({
            message: 'Portfolio data updated successfully',
            portfolio
        });
    }
    catch (error) {
        console.error('Error updating data:', error);
        res.status(500).json({
            error: 'An error occurred while updating the portfolio data.',
            details: getErrorMessage(error)
        });
    }
});
exports.default = router;
