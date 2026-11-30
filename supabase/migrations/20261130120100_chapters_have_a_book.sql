-- A chapter always belongs to a book, and the scope is that book ('ai-stack').
--
-- Without this a chapter with a null scope would be unique among threads'
-- null-scoped slugs instead of within its book, and the reader, which asks for
-- scope = 'ai-stack', would never find it.
alter table public.documents
  drop constraint if exists chapters_have_a_book;

alter table public.documents
  add constraint chapters_have_a_book check (
    collection <> 'chapter' or scope is not null
  );
