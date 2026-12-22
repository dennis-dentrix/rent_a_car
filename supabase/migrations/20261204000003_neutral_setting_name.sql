-- The setting that carries a company's booking between these two functions was named after the product. It now has
-- a name no rebrand touches. Each stored definition is run again with only that name replaced, so the bodies are not
-- copied here and the functions keep their grants.
do $$
declare
  routine regproc;
begin
  foreach routine in array array['public.lock_changeable_booking', 'public.operator_change_booking_dates']::regproc[] loop
    execute replace(pg_get_functiondef(routine), 'carvo.company_change', 'app.company_change');
  end loop;
end;
$$;
