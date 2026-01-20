const express = require(`express`);
const router = express.Router();
const Blog = require(`../models/blog.js`);
const {getAllBlogs, getBlog, createBlog, updateBlog, deleteBlog} = require(`../controllers/blog_controller.js`);

router.get(`/`, getAllBlogs);
router.get(`/:id`, getBlog);
router.post(`/`, createBlog);
router.put(`/:id`, updateBlog);
router.delete(`/:id`, deleteBlog);

module.exports = router;
