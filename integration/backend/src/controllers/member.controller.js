import {
  getMembersService,
  addMemberService,
  removeMemberService
} from "../services/member.service.js";

// GET project members
export const getMembers = async (req, res) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    const members = await getMembersService(
      req.params.id,
      req.userId
    );

    return res.status(200).json({
      success: true,
      data: members
    });
  } catch (error) {
    if (error.message === "Project not found or access denied") {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch members"
    });
  }
};

// POST add member
export const addMember = async (req, res) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Member email is required"
      });
    }

    const member = await addMemberService(
      req.params.id,
      req.userId,
      email.trim().toLowerCase()
    );

    return res.status(201).json({
      success: true,
      message: "Member added successfully",
      data: member
    });
  } catch (error) {
    if (error.message === "Admin permission required") {
      return res.status(403).json({
        success: false,
        message: error.message
      });
    }

    if (error.message === "User not found") {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "User is already a project member"
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to add member"
    });
  }
};

// DELETE remove member
export const removeMember = async (req, res) => {
  try {
    if (
      !/^\d+$/.test(req.params.id) ||
      !/^\d+$/.test(req.params.userId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID or user ID"
      });
    }

    const result = await removeMemberService(
      req.params.id,
      req.userId,
      req.params.userId
    );

    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    if (error.message === "Admin permission required") {
      return res.status(403).json({
        success: false,
        message: error.message
      });
    }

    if (error.message === "Admin cannot remove themselves") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (error.message === "Member not found") {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Failed to remove member"
    });
  }
};
