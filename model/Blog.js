const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema(
  {
    user: {
      type: String,
      required: true
    },
    comment: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

const BlogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    content: {
      type: String,
      required: true
    },

    author: {
      type: String,
      required: true
    },

    information: {
      type: String,
      default: ""
    },

    comments: [CommentSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Blog", BlogSchema);
