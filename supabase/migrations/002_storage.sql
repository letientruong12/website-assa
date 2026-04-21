-- Chạy sau khi tạo bucket tên "documents" (private) trong Dashboard, hoặc:
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

create policy "documents insert own"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and auth.uid()::text = (storage.foldername (name))[1]);

create policy "documents select own"
  on storage.objects for select to authenticated
  using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername (name))[1]);

create policy "documents delete own"
  on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername (name))[1]);
