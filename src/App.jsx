import { useEffect, useState } from "react";
import "./App.css";

// Helper function to extract the domain from a URL
const getDomain = (url) => {
  if (!url) return "";
  try {
    // If no protocol, add https://
    if (!/^https?:\/\//i.test(url)) {
      url = "https://" + url;
    }
    return new URL(url).hostname.replace("www.", "");
  } catch (error) {
    return "";
  }
};


export default function App() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchNews() {
      setLoading(true);
      try {
        // Get top story IDs
        const res = await fetch(
          "https://hacker-news.firebaseio.com/v0/topstories.json"
        );
        const storyIds = await res.json();

        // Fetch the top 15 stories
        const stories = await Promise.all(
          storyIds.slice(0, 15).map(async (id) => {
            const storyRes = await fetch(
              `https://hacker-news.firebaseio.com/v0/item/${id}.json`
            );
            return storyRes.json();
          })
        );

        setNews(stories);
      } catch (error) {
        console.error("Error fetching Hacker News:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchNews();
  }, []);

  const renderSkeleton = () => {
    return Array.from({ length: 15 }).map((_, index) => (
      <li key={index} className="news-item skeleton">
        <div className="skeleton-rank"></div>
        <div className="skeleton-content">
          <div className="skeleton-title"></div>
          <div className="skeleton-meta"></div>
        </div>
      </li>
    ));
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Hacker News</h1>
        <p>Top 15 Trending Stories</p>
      </header>

      {loading ? (
        <ul className="news-list">{renderSkeleton()}</ul>
      ) : (
        <ul className="news-list">
          {news.map((story, index) => (
            <li key={story.id} className="news-item">
              <div className="rank">{index + 1}</div>
              <div className="story-content">
                <a
                  href={story.url || `https://news.ycombinator.com/item?id=${story.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="story-title"
                >
                  {story.title}
                  {story.url && <span className="domain">({getDomain(story.url)})</span>}
                </a>
                <div className="meta">
                  <span>{story.score} points</span>
                  <span>by {story.by}</span>
                  <span>{story.descendants || 0} comments</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
