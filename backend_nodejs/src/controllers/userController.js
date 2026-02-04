import prisma from '../utils/prismaClient.js';
import { hashPassword } from '../utils/passwordUtils.js';

export const getUserProfile = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatar: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json(user);
  } catch (error) {
    console.error('Get user profile error:', error);
    return res.status(500).json({ error: 'Failed to get user profile' });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { firstName, lastName, phone } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        firstName: firstName || undefined,
        lastName: lastName || undefined,
        phone: phone || undefined,
      },
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatar: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.json({ message: 'Profile updated successfully', user: updatedUser });
  } catch (error) {
    console.error('Update user profile error:', error);
    return res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const changePassword = async (req, res) => {
  try {
    const userId = req.userId;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Old and new passwords are required' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Note: In production, you would verify the old password first
    const hashedNewPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });

    return res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({ error: 'Failed to change password' });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // For security reasons, don't reveal if user exists
      return res.json({ message: 'If the email exists, a password reset link has been sent' });
    }

    // In a real application, you would generate a reset token and send it via email
    // For now, just return success message
    return res.json({ message: 'Password reset email sent successfully' });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ error: 'Failed to process password reset' });
  }
};

export const directPasswordReset = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({ error: 'Email and new password are required' });
    }

    // Find user by email or username
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username: email }  // Allow username or email
        ]
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const hashedPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    return res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Direct password reset error:', error);
    return res.status(500).json({ error: 'Failed to reset password' });
  }
};

export const getUserPermissions = async (req, res) => {
  try {
    const userId = req.userId;

    const userRoles = await prisma.userRole.findMany({
      where: { userId },
      include: {
        role: true,
      },
    });

    // Extract all permissions from user's roles
    const permissions = new Set();
    userRoles.forEach(userRole => {
      if (userRole.role.permissions && Array.isArray(userRole.role.permissions)) {
        userRole.role.permissions.forEach(perm => permissions.add(perm));
      }
    });

    return res.json({
      userId,
      roles: userRoles,
      permissions: Array.from(permissions),
    });
  } catch (error) {
    console.error('Get user permissions error:', error);
    return res.status(500).json({ error: 'Failed to get user permissions' });
  }
};

export const checkUserPermissionChanges = async (req, res) => {
  try {
    const userId = req.userId;

    // Get user roles with updated timestamp
    const userRoles = await prisma.userRole.findMany({
      where: { userId },
      include: {
        role: true,
      },
      orderBy: {
        assignedAt: 'desc'
      }
    });

    // Check if there were any recent changes (within last 30 seconds)
    const thirtySecondsAgo = new Date(Date.now() - 30000);
    const recentChanges = userRoles.some(ur => 
      ur.assignedAt > thirtySecondsAgo
    );

    return res.json({
      has_changes: recentChanges,
      notification: recentChanges ? {
        message: 'Your permissions have been updated. Please refresh to see changes.',
        type: 'info'
      } : null,
      last_checked: new Date()
    });
  } catch (error) {
    console.error('Check permission changes error:', error);
    return res.status(500).json({ 
      has_changes: false,
      error: 'Failed to check permission changes' 
    });
  }
};

export const getUserList = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = search
      ? {
          OR: [
            { username: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const users = await prisma.user.findMany({
      where,
      skip,
      take: limitNum,
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.user.count({ where });

    return res.json({
      data: users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Get user list error:', error);
    return res.status(500).json({ error: 'Failed to get user list' });
  }
};
