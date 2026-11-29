import { clerkClient, getAuth } from "@clerk/express";

export const protectRoute = async (req, res, next) => {
	// FIX: @clerk/express v2 menyediakan auth melalui getAuth(req) / req.auth(), bukan req.auth.userId
	const { userId } = getAuth(req);
	if (!userId) {
		return res.status(401).json({ message: "Unauthorized - you must be logged in" });
	}
	next();
};

export const requireAdmin = async (req, res, next) => {
	try {
		// FIX: gunakan getAuth(req) agar userId terbaca di @clerk/express v2
		const { userId } = getAuth(req);
		if (!userId) {
			return res.status(401).json({ message: "Unauthorized - you must be logged in" });
		}

		const currentUser = await clerkClient.users.getUser(userId);
		const isAdmin = process.env.ADMIN_EMAIL === currentUser.primaryEmailAddress?.emailAddress;

		if (!isAdmin) {
			return res.status(403).json({ message: "Unauthorized - you must be an admin" });
		}

		next();
	} catch (error) {
		next(error);
	}
};
