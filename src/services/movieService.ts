import axios from "axios";
import type { Movie } from "../types/movie";

interface fetchMoviesProps {
  page: number;
  query: string;
}

// 1. Додаємо total_pages в інтерфейс відповіді бекенда

export interface MovieHTTPResponse {
  results: Movie[];
  total_pages: number;
}

export default async function fetchMovies(
  props: fetchMoviesProps,
): Promise<MovieHTTPResponse> {
  const { data } = await axios.get<MovieHTTPResponse>(
    "https://api.themoviedb.org/3/search/movie",
    {
      params: {
        page: props.page,
        query: props.query,
      },
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_API_KEY}`,
      },
    },
  );

  // 2. Повертаємо ВСЮ data, щоб компонент App знав, скільки всього сторінок існує
  return data;
}
