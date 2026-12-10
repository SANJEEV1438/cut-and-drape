-- Default seed data for Cut & Drape

insert into public.shop_settings (id, business_name, phone, open_time, close_time, address_url)
values (
  1,
  'Cut & Drape',
  '9629600878',
  '09:00',
  '17:00',
  'https://maps.app.goo.gl/sihBih93fbV3PUJy6'
)
on conflict (id) do nothing;

insert into public.about_content (id, story_en, story_ta, portrait_path, workshop_photos)
values (
  1,
  'Cut & Drape is a bespoke tailoring and hand-embroidery atelier dedicated to timeless silhouettes, meticulous fitting, and heirloom needlework. Every garment—from everyday cotton blouses to bridal maggam and zardosi ensembles—is drafted, cut, and finished with quiet care.',
  'கட் & டிரேப் என்பது நுணுக்கமான தையல் மற்றும் கை எம்பிராய்டரி கலைக்கூடமாகும். அன்றாட காட்டன் ப்ளவுஸ் முதல் மணமகள் மேகம் மற்றும் ஜர்தோசி ஆடைகள் வரை ஒவ்வொரு உடையும் கவனத்துடனும் நேர்த்தியுடனும் வடிவமைக்கப்படுகிறது.',
  null,
  '[]'::jsonb
)
on conflict (id) do nothing;

-- Service categories (matching price_list.xlsx)
insert into public.categories (slug, name_en, name_ta, kind, sort_order) values
  ('blouses', 'Blouses', 'ப்ளவுஸ்கள்', 'service', 1),
  ('salwar-suits-kurtis-bottoms', 'Salwar Suits, Kurtis & Bottoms', 'சல்வார் சூட், குர்தி & பாட்டம்ஸ்', 'service', 2),
  ('sarees-lehengas-gowns', 'Sarees, Lehengas & Gowns', 'சேலை, லெஹங்கா & கவுன்', 'service', 3),
  ('nighty', 'Nighty', 'நைட்டி', 'service', 4),
  ('common-alterations-extras', 'Common Alterations & Extras', 'பொதுவான மாற்றங்கள் & கூடுதல்', 'service', 5),
  -- Design gallery categories
  ('bridal-maggam', 'Bridal & Maggam', 'மணமகள் & மேகம்', 'design', 1),
  ('aari-zardosi', 'Aari & Zardosi', 'ஆரி & ஜர்தோசி', 'design', 2),
  ('festive-blouses', 'Festive Blouses', 'பண்டிகை ப்ளவுஸ்கள்', 'design', 3),
  ('lehengas-gowns', 'Lehengas & Gowns', 'லெஹங்கா & கவுன்', 'design', 4),
  ('custom-kurtis', 'Custom Kurtis', 'கஸ்டம் குர்திகள்', 'design', 5)
on conflict (slug) do nothing;
