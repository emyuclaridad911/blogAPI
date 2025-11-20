const Blog = require("../model/Blog");
const User = require("../model/User");
const bcrypt = require('bcryptjs');
const auth = require("../auth");
const { errorHandler } = auth;
const mongoose = require("mongoose");

// Create a blog (any logged-in user)
module.exports.createBlog = async (req, res) => {
  try {
    const { title, content, information } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required." });
    }

    if (!req.user || !req.user.username) {
      return res.status(401).json({ message: "User not authenticated." });
    }

    const newBlog = new Blog({
      title,
      content,
      information: information || "",
      author: req.user.username
    });

    await newBlog.save();

    return res.status(201).json({
      message: "Blog created successfully!",
      blog: newBlog
    });
  } catch (error) {
    console.error("Error creating blog:", error);
    return res.status(500).json({ message: "Server error while creating blog." });
  }
};


// Get all blogs (public)
module.exports.getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    return res.status(200).json(blogs);
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return res.status(500).json({ message: "Server error while fetching blogs." });
  }
};

// Get single blog by ID (public)
module.exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found." });

    return res.status(200).json(blog);
  } catch (error) {
    console.error("Error fetching blog:", error);
    return res.status(500).json({ message: "Server error while fetching blog." });
  }
};

// Update blog (author only)
module.exports.updateBlog = async (req, res) => {
  try {
    const blogId = req.params.id;
    const { title, content, information } = req.body;

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ message: "Blog not found." });

    // Only the blog author (by username) or admin can update
    if (!req.user || (blog.author !== req.user.username && !req.user.isAdmin)) {
      return res.status(403).json({ message: "You cannot update this blog." });
    }

    if (title) blog.title = title;
    if (content) blog.content = content;
    if (information !== undefined) blog.information = information;

    await blog.save();

    return res.status(200).json({
      message: "Blog updated successfully.",
      blog
    });
  } catch (error) {
    console.error("Error updating blog:", error);
    return res.status(500).json({ message: "Server error while updating blog." });
  }
};


// Delete blog (author or admin)
module.exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found." });

    // Only the blog author (by username) or admin can delete
    if (!req.user || (blog.author !== req.user.username && !req.user.isAdmin)) {
      return res.status(403).json({ message: "You cannot delete this blog." });
    }

    await Blog.findByIdAndDelete(blog._id);

    return res.status(200).json({ message: "Blog deleted successfully." });
  } catch (error) {
    console.error("Error deleting blog:", error);
    return res.status(500).json({ message: "Server error while deleting blog." });
  }
};



// Add comment (any logged-in user)
module.exports.addComment = async (req, res) => {
  try {
    const blogId = req.params.id;
    const { comment } = req.body;

    if (!comment) {
      return res.status(400).json({ message: "Comment cannot be empty." });
    }

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ message: "Blog not found." });

    // Find the username of the logged-in user
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found." });

    const newComment = {
      user: user.username,  // store username
      comment
    };

    blog.comments.push(newComment);
    await blog.save();

    return res.status(201).json({
      message: "Comment added successfully.",
      comment: newComment,
      blog // optional: include full blog with all comments
    });

  } catch (error) {
    console.error("Error adding comment:", error);
    return res.status(500).json({ message: "Server error while adding comment." });
  }
};

// Delete comment (admin only)
module.exports.deleteComment = async (req, res) => {
  try {
    const { id: blogId, commentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(blogId) || !mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid blog or comment ID." });
    }

    const blog = await Blog.findById(blogId);
    if (!blog) return res.status(404).json({ message: "Blog not found." });

    const comment = blog.comments.find(c => c._id.toString() === commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found." });

    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ message: "Only admins can delete comments." });
    }

    // Remove comment
    blog.comments = blog.comments.filter(c => c._id.toString() !== commentId);
    await blog.save();

    return res.status(200).json({ message: "Comment deleted successfully." });

  } catch (error) {
    console.error("Error deleting comment:", error);
    return res.status(500).json({
      message: "Server error while deleting comment.",
      error: error.message
    });
  }
};



