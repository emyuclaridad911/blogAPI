const express = require("express");
const { verify } = require("../auth");
const blogController = require("../controller/blog");

const router = express.Router();

// CRUD Routes
router.post("/", verify, blogController.createBlog);           // create blog
router.get("/", blogController.getAllBlogs);                   // get all blogs
router.get("/:id", blogController.getBlogById);                // get single blog
router.put("/:id", verify, blogController.updateBlog);         // update blog
router.delete("/:id", verify, blogController.deleteBlog);      // delete blog

// Comments
router.post("/:id/comment", verify, blogController.addComment);                  // add comment
router.delete("/:id/comment/:commentId", verify, blogController.deleteComment);  // delete comment

module.exports = router;
