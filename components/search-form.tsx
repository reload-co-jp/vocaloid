import Form from "next/form"
import { ComponentProps, FC } from "react"

/** 曲とボカロPの検索フォーム。送信すると検索ページへ移動する */
export const SearchForm: FC<ComponentProps<"input">> = (inputProps) => (
  <Form action="/search/" className="search-form" role="search">
    <input
      type="search"
      name="q"
      className="search-form__input"
      aria-label="曲名・ボカロP名"
      placeholder="曲名・ボカロP名"
      autoComplete="off"
      enterKeyHint="search"
      {...inputProps}
    />
    <button type="submit" className="search-form__button">
      検索
    </button>
  </Form>
)
