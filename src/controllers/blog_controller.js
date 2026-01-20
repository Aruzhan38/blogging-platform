const Blog = require(`../models/blog`);
const mongoose = require(`mongoose`);

const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    return res.status(200).json(blogs);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving blogs", error: error.message });
  }
};


const getBlog = async (req, res) => {
  try {

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid blog id." });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: `Blog not found` });
    }
    res.status(200).json(blog);
  } catch (error) {
    res.status(500).json({ message: `Error retrieving blog`, error: error.message });
  }
};

const createBlog = async (req, res) => {
  try {
    const title = req.body.title?.trim();
    const body = req.body.body?.trim();

    if (!title || !body) {
        return res.status(400).json({ message: "Title and body are required." });
    }

    const newBlog = await Blog.create({
      title: title,
      body: body,
      author: req.body.author?.trim() || `Anonymous`
    });
    
    res.status(201).json(newBlog);
  } catch (error) {
    res.status(500).json({ message: `Error creating blog`, error: error.message });
  }
};

const updateBlog = async (req, res) => {
  try {

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid blog id." });
    }

    if (req.body.title !== undefined && !req.body.title.trim()) {
        return res.status(400).json({ message: "Title cannot be empty." });
    }
    if (req.body.body !== undefined && !req.body.body.trim()) {
        return res.status(400).json({ message: "Body cannot be empty." });
    }

    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
        {
            ...(req.body.title !== undefined ? { title: req.body.title.trim() } : {}),
            ...(req.body.body !== undefined ? { body: req.body.body.trim() } : {}),
            ...(req.body.author !== undefined ? { author: req.body.author.trim() || `Anonymous` } : {})
        },
      { new: true, runValidators: true } 
    );

    if (!updatedBlog) {
      return res.status(404).json({ message: `Blog not found` });
    }

    res.status(200).json(updatedBlog);
  } catch (error) {
    res.status(500).json({ message: `Error updating blog`, error: error.message });
  }
};

const deleteBlog = async (req, res) => {
  try {

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid blog id." });
    }
    const deletedBlog = await Blog.findByIdAndDelete(req.params.id);
    if (!deletedBlog) {
      return res.status(404).json({ message: `Blog not found` });
    }
    res.status(200).json({ message: `Blog deleted successfully` });
  } catch (error) {
    res.status(500).json({ message: `Error deleting blog`, error });
  }
};

module.exports = {
    getAllBlogs,
    getBlog,
    createBlog,
    updateBlog,
    deleteBlog
};