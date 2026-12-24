import type { BlogPost } from "./types";
import { post as accept_upi_payments_as_a_creator } from "./posts/accept-upi-payments-as-a-creator";
import { post as digital_product_ideas_for_creators } from "./posts/digital-product-ideas-for-creators";
import { post as gst_and_income_tax_for_influencers_india } from "./posts/gst-and-income-tax-for-influencers-india";
import { post as gumroad_alternatives_india } from "./posts/gumroad-alternatives-india";
import { post as how_to_make_money_as_an_influencer_in_india } from "./posts/how-to-make-money-as-an-influencer-in-india";
import { post as how_to_price_digital_products } from "./posts/how-to-price-digital-products";
import { post as link_in_bio_that_sells } from "./posts/link-in-bio-that-sells";
import { post as monetize_instagram_small_following } from "./posts/monetize-instagram-small-following";
import { post as passive_income_ideas_for_creators } from "./posts/passive-income-ideas-for-creators";
import { post as protect_digital_products_from_piracy } from "./posts/protect-digital-products-from-piracy";
import { post as sell_chatgpt_prompts } from "./posts/sell-chatgpt-prompts";
import { post as sell_digital_products_online_india } from "./posts/sell-digital-products-online-india";
import { post as sell_dsa_sheets_interview_prep } from "./posts/sell-dsa-sheets-interview-prep";
import { post as sell_notes_online_india } from "./posts/sell-notes-online-india";
import { post as youtube_income_beyond_adsense } from "./posts/youtube-income-beyond-adsense";

export type { BlogCategory, BlogPost } from "./types";

/** Display order: the strongest evergreen guides first. */
export const POSTS: BlogPost[] = [
  how_to_make_money_as_an_influencer_in_india,
  sell_digital_products_online_india,
  youtube_income_beyond_adsense,
  monetize_instagram_small_following,
  sell_chatgpt_prompts,
  sell_notes_online_india,
  sell_dsa_sheets_interview_prep,
  digital_product_ideas_for_creators,
  how_to_price_digital_products,
  accept_upi_payments_as_a_creator,
  gst_and_income_tax_for_influencers_india,
  link_in_bio_that_sells,
  passive_income_ideas_for_creators,
  gumroad_alternatives_india,
  protect_digital_products_from_piracy,
];

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);

/** Same-category posts first, then the rest — for "Keep reading". */
export function relatedPosts(post: BlogPost, limit = 3) {
  const others = POSTS.filter((p) => p.slug !== post.slug);
  return [
    ...others.filter((p) => p.category === post.category),
    ...others.filter((p) => p.category !== post.category),
  ].slice(0, limit);
}

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
