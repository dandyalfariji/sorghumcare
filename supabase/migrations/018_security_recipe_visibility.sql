-- Details are visible only when the caller can read the parent recipe.
-- The parent SELECT policies determine access for anonymous users, owners and admins.
-- Evaluate the parent query as the caller so recipe RLS is not bypassed.
begin;

drop policy if exists "recipes ingredients public read" on public.recipe_ingredients;
drop policy if exists "recipe_ingredients read visible recipes" on public.recipe_ingredients;
create policy "recipe_ingredients read visible recipes"
  on public.recipe_ingredients for select
  using (
    exists (
      select 1
      from public.recipes as recipe
      where recipe.id = recipe_ingredients.recipe_id
    )
  );

drop policy if exists "recipe steps public read" on public.recipe_steps;
drop policy if exists "recipe_steps read visible recipes" on public.recipe_steps;
create policy "recipe_steps read visible recipes"
  on public.recipe_steps for select
  using (
    exists (
      select 1
      from public.recipes as recipe
      where recipe.id = recipe_steps.recipe_id
    )
  );

drop policy if exists "recipe targets public read" on public.recipe_targets;
drop policy if exists "recipe_targets read visible recipes" on public.recipe_targets;
create policy "recipe_targets read visible recipes"
  on public.recipe_targets for select
  using (
    exists (
      select 1
      from public.recipes as recipe
      where recipe.id = recipe_targets.recipe_id
    )
  );

-- Social rows can also reveal a private recipe. Keep their existing policies
-- intact and require parent visibility in addition to any permissive policy.
drop policy if exists "recipe_likes require visible recipe" on public.recipe_likes;
create policy "recipe_likes require visible recipe"
  on public.recipe_likes as restrictive for select
  using (
    exists (
      select 1
      from public.recipes as recipe
      where recipe.id = recipe_likes.recipe_id
    )
  );

drop policy if exists "recipe_reviews require visible recipe" on public.recipe_reviews;
create policy "recipe_reviews require visible recipe"
  on public.recipe_reviews as restrictive for select
  using (
    exists (
      select 1
      from public.recipes as recipe
      where recipe.id = recipe_reviews.recipe_id
    )
  );

drop policy if exists "recipe_comments require visible recipe" on public.recipe_comments;
create policy "recipe_comments require visible recipe"
  on public.recipe_comments as restrictive for select
  using (
    exists (
      select 1
      from public.recipes as recipe
      where recipe.id = recipe_comments.recipe_id
    )
  );

-- Optional on older installations; a visible comment already requires a
-- visible recipe via the policy above.
do $$
begin
  if to_regclass('public.comment_likes') is not null then
    drop policy if exists "comment_likes require visible recipe" on public.comment_likes;
    create policy "comment_likes require visible recipe"
      on public.comment_likes as restrictive for select
      using (
        exists (
          select 1
          from public.recipe_comments as parent_comment
          where parent_comment.id = comment_likes.comment_id
        )
      );
  end if;
end;
$$;

-- PostgreSQL 15+: run the aggregate with the caller's table permissions and RLS.
alter view public.v_recipe_stats set (security_invoker = true);

commit;
