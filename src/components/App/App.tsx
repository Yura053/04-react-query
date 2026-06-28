import { useState, useEffect } from "react"; // 1. Додали useEffect в імпорт
import { useQuery } from "@tanstack/react-query";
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

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["movies", query, page],
    queryFn: () => fetchMovies({ query: query.trim(), page }),
    enabled: query !== "",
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

  // ОСЬ ЦЕЙ ШМАТОК КОДУ МИ ЗМІНИЛИ (загорнули в useEffect)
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

      {isLoading && <Loader />}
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
