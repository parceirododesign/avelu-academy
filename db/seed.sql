-- Categorias iniciais do acervo. Rode depois de 001_schema.sql.
insert into categories (kind, name, date_start, date_end) values
  ('data_comemorativa', 'Natal', '2026-12-01', '2026-12-25'),
  ('data_comemorativa', 'Ano Novo', '2026-12-26', '2027-01-10'),
  ('data_comemorativa', 'Volta às aulas', '2027-01-20', '2027-02-15'),
  ('data_comemorativa', 'Dia do Consumidor', '2027-03-08', '2027-03-15'),
  ('data_comemorativa', 'Dia das Mães', '2027-04-25', '2027-05-09'),
  ('data_comemorativa', 'Qualquer data', null, null),
  ('tipo_bem', 'Imóvel', null, null),
  ('tipo_bem', 'Veículo', null, null),
  ('tipo_bem', 'Serviço', null, null),
  ('objetivo', 'Divulgar a loja', null, null),
  ('objetivo', 'Convite para simular', null, null),
  ('objetivo', 'Educação sobre consórcio', null, null),
  ('objetivo', 'Data especial', null, null)
on conflict (kind, name) do nothing;

-- Para dar o papel de admin a alguém do time Avelu (use o id do usuário na Avelu, o "sub" do token):
-- insert into staff_roles (user_id, role) values ('<id-na-avelu>', 'admin_avelu');
