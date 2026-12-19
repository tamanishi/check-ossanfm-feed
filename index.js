import core from '@actions/core';
import Parser from 'rss-parser';
const parser = new Parser();
import fetch from 'node-fetch';
import fs from 'fs';

function latestKey(feed) {
  const item = feed.items[0];
  if (!item) return '';
  return item.guid || item.link || item.isoDate || item.pubDate || '';
}

try {
  const response = await fetch("https://ossan.fm/feed.xml");
  if (!response.ok) {
    throw new Error(`feed fetch failed: ${response.status} ${response.statusText}`);
  }
  const currBody = await response.text();
  const currFeed = await parser.parseString(currBody);

  let prevKey = null;
  try {
    const prevBody = fs.readFileSync("./rss.xml", "utf-8");
    const prevFeed = await parser.parseString(prevBody);
    prevKey = latestKey(prevFeed);
  } catch (e) {
    // No readable previous feed: treat as updated.
  }

  let result = "not updated";
  if (prevKey !== latestKey(currFeed)) {
    fs.writeFileSync("./rss.xml", currBody);
    result = "updated";
  }
  core.setOutput("result", result);
} catch (error) {
  core.setFailed(error.message);
  core.setOutput("result", "not updated");
}
