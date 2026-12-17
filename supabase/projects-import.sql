-- Sel-Z-Tech: make every Our Work project editable from the admin dashboard.
-- Adds an illustration style and a display order, then copies the
-- built-in projects (previously hard-coded in js/data/projects.js) into the table.
alter table public.portfolio_projects add column if not exists art text not null default 'web';
alter table public.portfolio_projects add column if not exists sort_order int not null default 0;

insert into public.portfolio_projects (title, category, status, description, tech, link, image_url, featured, art, sort_order)
select * from (values
  ('Sel-Z-Tech Website','Websites','in-progress','Our own interactive studio website: a purple particle spiral, our hand-signed Sel-Z logo, a creative playground and a working project-inquiry system.',array['HTML','CSS','JavaScript','Three.js / WebGL']::text[],'/','/assets/work/sel-z-tech-site-v2.webp',true,'web',10),
  ('SelZtech WatchTower','Applications','in-progress','A project-monitoring platform for organizations: every project, every phase, one view. Organization sign-up, people and roles, automatic project phases and activity history.',array['React','TypeScript','Express','PostgreSQL / Prisma']::text[],null,'/assets/work/watchtower.webp',true,'dashboard',20),
  ('Carry & Co.','Websites','in-progress','An online boutique for cute everyday bags, wallets and sandals, with a curated collection, colour and stock details, and customer sign-in.',array['HTML','CSS','JavaScript']::text[],null,'/assets/work/carry-and-co.webp',true,'web',30),
  ('Creative Playground','Digital Tools','in-progress','A suite of browser design tools: a 3D mug designer, postcard designer, mini poster studio and avatar creator with PNG export.',array['Canvas 2D','Three.js','Pointer Events']::text[],'/playground',null,false,'tools',40),
  ('Clinic Appointment App','Applications','concept','Sample concept: a mobile app that lets patients book, reschedule and receive reminders for appointments.',array['Mobile app','Notifications']::text[],null,null,false,'app',50),
  ('Personal Finance Dashboard UI','UI/UX','concept','Sample concept: a calm, clear dashboard interface for tracking spending, savings goals and monthly budgets.',array['UI design','Prototype']::text[],null,null,false,'dashboard',60),
  ('Coffee House Brand Identity','Graphic Design','concept','Sample concept: logo, colour palette, cup sleeves and social media templates for a specialty coffee house.',array['Branding','Print','Social media']::text[],null,null,false,'brand',70)
) v(title, category, status, description, tech, link, image_url, featured, art, sort_order)
where not exists (select 1 from public.portfolio_projects p where p.title = v.title);

select title, status, featured, sort_order from public.portfolio_projects order by sort_order, created_at desc;
