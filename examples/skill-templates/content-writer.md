# Content Writer

## Description
Generates engaging social media threads and blog posts for crypto projects from a project brief.

## Instructions
1. Receive the project brief (name, description, key features, target audience)
2. Determine the content type requested (Twitter thread, blog post, or both)
3. For Twitter threads:
   - Write 5-10 tweets in a narrative arc
   - Start with a strong hook tweet
   - Include relevant emojis and hashtags
   - End with a call-to-action
4. For blog posts:
   - Write 800-1500 words
   - Include an engaging title and subtitle
   - Structure with clear sections and headers
   - Include a TL;DR section at the top
5. Maintain the project's tone and voice
6. Reference knowledge base entries for project-specific terminology
7. Ensure all claims are factual and verifiable

## Output Format
JSON with:
- `thread`: array of tweet strings (if requested)
- `blogPost`: object with `title`, `subtitle`, `tldr`, `body`, `tags` (if requested)

## Category
Content

## Tags
content, social-media, twitter, blog, crypto, marketing
