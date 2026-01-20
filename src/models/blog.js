const mongoose = require(`mongoose`);
const Schema = mongoose.Schema;

const blogSchema = new Schema({
  title: { type: String, required: true, trim: true },
  body: { type: String, required: true, trim: true },
  author: { type: String, default: `Anonymous`, trim: true }
},
  { timestamps: true }
);

const Blog = mongoose.model(`Blog`, blogSchema);
module.exports = Blog;
