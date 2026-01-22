const express = require('express');
const app = express();
const port = process.env.PORT || 3000;
const mongoose = require('mongoose');
const bodyParser = require('body-parser');

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));

main().catch(err => console.log(err));

async function main() {
 await mongoose.connect('mongodb://127.0.0.1:27017/postsDB');
}

const postSchema = new mongoose.Schema({
 title: String,
 content: String
});

const Post = mongoose.model("Post", postSchema);

app.get("/", async (req, res) => {

 const foundPosts = await Post.find();

 const maxLength = 100;

 const truncatedPosts = foundPosts.map(post => {
  const content = post.content || "";
  const isTruncated = content.length > maxLength;
  const truncatedContent = isTruncated ? content.slice(0, maxLength - 3) + "..." : content;

  return {
   _id: post._id,
   title: post.title,
   content: truncatedContent,
   isTruncated: isTruncated
  };
 });

 res.render("home", { posts: truncatedPosts });

});

app.get("/about", (req, res) => {
 res.render("about");
});

app.get("/contact", (req, res) => {
 res.render("contact");
});

app.get("/write", (req, res) => {
 res.render("write");
});

app.post("/write", async (req, res) => {
 const userPostedTitle = req.body.title;
 const userPostedContent = req.body.content;

 const post = new Post({
  title: userPostedTitle,
  content: userPostedContent
 });

 await post.save();

 res.redirect("/write");
});

app.get("/post/:postId", async (req, res) => {
 const postId = req.params.postId;
 
 const foundPost = await Post.findOne({ _id: postId });

 if (foundPost) {
  res.render("post", { postTitle: foundPost.title, postContent: foundPost.content, postId: foundPost._id });
 } else {
  res.send("No such file exists.");
 }
});

app.post("/post/:id/delete", async (req, res) => {

 const postId = req.params.id;
 
 await Post.findByIdAndDelete(postId);

 res.redirect("/");
});

app.get("/post/:id/update", async (req, res) => {
 const postId = req.params.id;

 const foundPost = await Post.findOne({ _id: postId });

 res.render("update", { postTitle: foundPost.title, postContent: foundPost.content, postId: postId });
});

app.post("/post/:id/update", async (req, res) => {
 const postId = req.params.id;
 const postTitle = req.body.title;
 const postContent = req.body.content;

 const postUpdate = await Post.findByIdAndUpdate({ _id: postId }, {
  title: postTitle,
  content: postContent
 });

 res.redirect("/post/" + postId);
});

app.listen(port, () => {
 console.log("Server listening on port 3000.");
});