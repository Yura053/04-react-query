import { useState, useEffect } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query"; // Додав keepPreviousData
import ReactPaginateModule from "react-paginate";
import type { ReactPaginateProps } from "react-paginate";
import type { ComponentType } from "react";
import toast, { Toaster } from "react-hot-toast";

import css from "./App.module.css";
import "modern-normalize";
import fetchMovies from "../../services/movieService";
import type { Movie } from "../../types/movie";
import SearchBar from "../SearchBar/SearchBar";
import MovieGrid from "../MovieGrid/MovieGrid";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";

type ModuleWithDefault<T> = { default: T };
const ReactPaginate = (
  ReactPaginateModule as unknown as ModuleWithDefault<
    ComponentType<ReactPaginateProps>
  >
).default;

function App() {
  const [query, setQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isLoading, isError, error, isPlaceholderData } = useQuery({
    queryKey: ["movies", query, page],
    queryFn: () => fetchMovies({ query: query.trim(), page }),
    enabled: query !== "",
    placeholderData: keepPreviousData, //  додав обов'язкове поле для безшовної пагінації
  });

  const handleSubmit = (input: string) => {
    const trimmedInput = input.trim();
    if (!trimmedInput) {
      toast.error("Please enter a search term.");
      return;
    }
    setQuery(trimmedInput);
    setPage(1);
  };

  const handleSelect = (movie: Movie) => {
    setSelectedMovie(movie);
  };

  const handleModalClose = () => {
    setSelectedMovie(null);
  };

  const movies = data?.results || [];
  const totalPages = data?.total_pages || 0;

  useEffect(() => {
    if (isError && error) {
      toast.error((error as Error).message, { id: "error" });
    }
  }, [isError, error]);

  useEffect(() => {
    if (query && !isLoading && !isError && movies.length === 0) {
      toast.error("No movies found for your request.", { id: "no-data" });
    }
  }, [query, isLoading, isError, movies.length]);

  return (
    <div className={css.app}>
      <Toaster />
      <SearchBar onSubmit={handleSubmit} />

      {/* Показуємо лоадер тільки під час першого завантаження. Під час зміни сторінок блимання не буде завдяки placeholderData */}
      {isLoading && !isPlaceholderData && <Loader />}
      {isError && <ErrorMessage />}

      {movies.length > 0 && (
        <MovieGrid onSelect={handleSelect} movies={movies} />
      )}

      {totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={({ selected }) => setPage(selected + 1)}
          forcePage={page - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}

      {selectedMovie !== null && (
        <MovieModal movie={selectedMovie} onClose={handleModalClose} />
      )}
    </div>
  );
}

export default App;
