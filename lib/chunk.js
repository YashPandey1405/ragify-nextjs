import axios from "axios";
import * as cheerio from "cheerio";

export async function scrapeWebsite(url) {
  const { data } = await axios.get(url);
  const $ = cheerio.load(data);
  return $("p").text(); // grab all <p> tags text
}
