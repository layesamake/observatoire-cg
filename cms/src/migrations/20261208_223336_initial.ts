import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('fr', 'en');
  CREATE TYPE "public"."enum_publications_type" AS ENUM('bulletins-statistiques', 'notes-de-conjoncture', 'etudes', 'autres-publications');
  CREATE TYPE "public"."enum_publications_mode" AS ENUM('maritime', 'routier', 'ferroviaire', 'aerien', 'fluvial', 'multimodal');
  CREATE TYPE "public"."enum_publications_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__publications_v_version_type" AS ENUM('bulletins-statistiques', 'notes-de-conjoncture', 'etudes', 'autres-publications');
  CREATE TYPE "public"."enum__publications_v_version_mode" AS ENUM('maritime', 'routier', 'ferroviaire', 'aerien', 'fluvial', 'multimodal');
  CREATE TYPE "public"."enum__publications_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__publications_v_published_locale" AS ENUM('fr', 'en');
  CREATE TYPE "public"."enum_actualites_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__actualites_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__actualites_v_published_locale" AS ENUM('fr', 'en');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_published_locale" AS ENUM('fr', 'en');
  CREATE TYPE "public"."enum_textes_juridiques_nature" AS ENUM('loi', 'decret', 'arrete', 'convention', 'autre');
  CREATE TYPE "public"."enum_textes_juridiques_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__textes_juridiques_v_version_nature" AS ENUM('loi', 'decret', 'arrete', 'convention', 'autre');
  CREATE TYPE "public"."enum__textes_juridiques_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__textes_juridiques_v_published_locale" AS ENUM('fr', 'en');
  CREATE TYPE "public"."enum_chargeurs_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__chargeurs_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__chargeurs_v_published_locale" AS ENUM('fr', 'en');
  CREATE TYPE "public"."enum_jeux_de_donnees_frequence" AS ENUM('annuelle', 'trimestrielle', 'mensuelle');
  CREATE TYPE "public"."enum_jeux_de_donnees_mode" AS ENUM('maritime', 'routier', 'ferroviaire', 'aerien', 'fluvial', 'multimodal');
  CREATE TYPE "public"."enum_jeux_de_donnees_acces" AS ENUM('public', 'membres');
  CREATE TYPE "public"."enum_jeux_de_donnees_graphique" AS ENUM('barres', 'courbe', 'tableau');
  CREATE TYPE "public"."enum_jeux_de_donnees_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__jeux_de_donnees_v_version_frequence" AS ENUM('annuelle', 'trimestrielle', 'mensuelle');
  CREATE TYPE "public"."enum__jeux_de_donnees_v_version_mode" AS ENUM('maritime', 'routier', 'ferroviaire', 'aerien', 'fluvial', 'multimodal');
  CREATE TYPE "public"."enum__jeux_de_donnees_v_version_acces" AS ENUM('public', 'membres');
  CREATE TYPE "public"."enum__jeux_de_donnees_v_version_graphique" AS ENUM('barres', 'courbe', 'tableau');
  CREATE TYPE "public"."enum__jeux_de_donnees_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__jeux_de_donnees_v_published_locale" AS ENUM('fr', 'en');
  CREATE TYPE "public"."enum_documents_acces" AS ENUM('public', 'membres');
  CREATE TYPE "public"."enum_utilisateurs_role" AS ENUM('admin', 'redaction', 'editeur');
  CREATE TABLE "publications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"type" "enum_publications_type" DEFAULT 'autres-publications',
  	"mode" "enum_publications_mode" DEFAULT 'multimodal',
  	"date_publication" timestamp(3) with time zone,
  	"annee" numeric,
  	"fichier_id" integer,
  	"couverture_id" integer,
  	"liseuse" varchar,
  	"source" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_publications_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "publications_locales" (
  	"titre" varchar,
  	"resume" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_publications_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_type" "enum__publications_v_version_type" DEFAULT 'autres-publications',
  	"version_mode" "enum__publications_v_version_mode" DEFAULT 'multimodal',
  	"version_date_publication" timestamp(3) with time zone,
  	"version_annee" numeric,
  	"version_fichier_id" integer,
  	"version_couverture_id" integer,
  	"version_liseuse" varchar,
  	"version_source" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__publications_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__publications_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_publications_v_locales" (
  	"version_titre" varchar,
  	"version_resume" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "actualites" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"date_publication" timestamp(3) with time zone,
  	"date_estimee" boolean,
  	"image_id" integer,
  	"source" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_actualites_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "actualites_locales" (
  	"titre" varchar,
  	"chapo" varchar,
  	"contenu" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "actualites_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"medias_id" integer
  );
  
  CREATE TABLE "_actualites_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_date_publication" timestamp(3) with time zone,
  	"version_date_estimee" boolean,
  	"version_image_id" integer,
  	"version_source" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__actualites_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__actualites_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_actualites_v_locales" (
  	"version_titre" varchar,
  	"version_chapo" varchar,
  	"version_contenu" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_actualites_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"medias_id" integer
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_locales" (
  	"titre" varchar,
  	"contenu" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__pages_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_pages_v_locales" (
  	"version_titre" varchar,
  	"version_contenu" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "textes_juridiques" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nature" "enum_textes_juridiques_nature",
  	"reference" varchar,
  	"date_texte" timestamp(3) with time zone,
  	"fichier_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_textes_juridiques_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "textes_juridiques_locales" (
  	"titre" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_textes_juridiques_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_nature" "enum__textes_juridiques_v_version_nature",
  	"version_reference" varchar,
  	"version_date_texte" timestamp(3) with time zone,
  	"version_fichier_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__textes_juridiques_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__textes_juridiques_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_textes_juridiques_v_locales" (
  	"version_titre" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "liens_utiles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar,
  	"ordre" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "liens_utiles_locales" (
  	"nom" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "equipe" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"photo_id" integer,
  	"ordre" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "equipe_locales" (
  	"fonction" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "chargeurs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"raison_sociale" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"filiere_id" integer,
  	"ville" varchar,
  	"adresse" varchar,
  	"email" varchar,
  	"telephone" varchar,
  	"site_web" varchar,
  	"position" geometry(Point),
  	"a_verifier" boolean DEFAULT false,
  	"remarques" varchar,
  	"source" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_chargeurs_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_chargeurs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_raison_sociale" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_filiere_id" integer,
  	"version_ville" varchar,
  	"version_adresse" varchar,
  	"version_email" varchar,
  	"version_telephone" varchar,
  	"version_site_web" varchar,
  	"version_position" geometry(Point),
  	"version_a_verifier" boolean DEFAULT false,
  	"version_remarques" varchar,
  	"version_source" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__chargeurs_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__chargeurs_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "filieres" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar NOT NULL,
  	"ordre" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "filieres_locales" (
  	"nom" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "jeux_de_donnees" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"frequence" "enum_jeux_de_donnees_frequence" DEFAULT 'annuelle',
  	"mode" "enum_jeux_de_donnees_mode" DEFAULT 'multimodal',
  	"acces" "enum_jeux_de_donnees_acces" DEFAULT 'public',
  	"graphique" "enum_jeux_de_donnees_graphique" DEFAULT 'barres',
  	"source" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_jeux_de_donnees_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "jeux_de_donnees_locales" (
  	"titre" varchar,
  	"description" varchar,
  	"unite" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_jeux_de_donnees_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_frequence" "enum__jeux_de_donnees_v_version_frequence" DEFAULT 'annuelle',
  	"version_mode" "enum__jeux_de_donnees_v_version_mode" DEFAULT 'multimodal',
  	"version_acces" "enum__jeux_de_donnees_v_version_acces" DEFAULT 'public',
  	"version_graphique" "enum__jeux_de_donnees_v_version_graphique" DEFAULT 'barres',
  	"version_source" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__jeux_de_donnees_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__jeux_de_donnees_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_jeux_de_donnees_v_locales" (
  	"version_titre" varchar,
  	"version_description" varchar,
  	"version_unite" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "observations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"jeu_id" integer NOT NULL,
  	"periode" varchar NOT NULL,
  	"indicateur" varchar NOT NULL,
  	"dimension" varchar,
  	"valeur" numeric NOT NULL,
  	"source" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "medias" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_vignette_url" varchar,
  	"sizes_vignette_width" numeric,
  	"sizes_vignette_height" numeric,
  	"sizes_vignette_mime_type" varchar,
  	"sizes_vignette_filesize" numeric,
  	"sizes_vignette_filename" varchar,
  	"sizes_grande_url" varchar,
  	"sizes_grande_width" numeric,
  	"sizes_grande_height" numeric,
  	"sizes_grande_mime_type" varchar,
  	"sizes_grande_filesize" numeric,
  	"sizes_grande_filename" varchar
  );
  
  CREATE TABLE "documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"acces" "enum_documents_acces" DEFAULT 'public' NOT NULL,
  	"source" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "membres_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "membres" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"organisation" varchar,
  	"actif" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "utilisateurs_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "utilisateurs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nom" varchar NOT NULL,
  	"role" "enum_utilisateurs_role" DEFAULT 'editeur' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"publications_id" integer,
  	"actualites_id" integer,
  	"pages_id" integer,
  	"textes_juridiques_id" integer,
  	"liens_utiles_id" integer,
  	"equipe_id" integer,
  	"chargeurs_id" integer,
  	"filieres_id" integer,
  	"jeux_de_donnees_id" integer,
  	"observations_id" integer,
  	"medias_id" integer,
  	"documents_id" integer,
  	"membres_id" integer,
  	"utilisateurs_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"membres_id" integer,
  	"utilisateurs_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "parametres" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"adresse" varchar,
  	"telephone" varchar,
  	"email" varchar,
  	"facebook" varchar,
  	"linkedin" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "parametres_locales" (
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "publications" ADD CONSTRAINT "publications_fichier_id_documents_id_fk" FOREIGN KEY ("fichier_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications" ADD CONSTRAINT "publications_couverture_id_medias_id_fk" FOREIGN KEY ("couverture_id") REFERENCES "public"."medias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications_locales" ADD CONSTRAINT "publications_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v" ADD CONSTRAINT "_publications_v_parent_id_publications_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."publications"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_v" ADD CONSTRAINT "_publications_v_version_fichier_id_documents_id_fk" FOREIGN KEY ("version_fichier_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_v" ADD CONSTRAINT "_publications_v_version_couverture_id_medias_id_fk" FOREIGN KEY ("version_couverture_id") REFERENCES "public"."medias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_v_locales" ADD CONSTRAINT "_publications_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actualites" ADD CONSTRAINT "actualites_image_id_medias_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."medias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "actualites_locales" ADD CONSTRAINT "actualites_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."actualites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actualites_rels" ADD CONSTRAINT "actualites_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."actualites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actualites_rels" ADD CONSTRAINT "actualites_rels_medias_fk" FOREIGN KEY ("medias_id") REFERENCES "public"."medias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actualites_v" ADD CONSTRAINT "_actualites_v_parent_id_actualites_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."actualites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actualites_v" ADD CONSTRAINT "_actualites_v_version_image_id_medias_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."medias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actualites_v_locales" ADD CONSTRAINT "_actualites_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_actualites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actualites_v_rels" ADD CONSTRAINT "_actualites_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_actualites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actualites_v_rels" ADD CONSTRAINT "_actualites_v_rels_medias_fk" FOREIGN KEY ("medias_id") REFERENCES "public"."medias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_locales" ADD CONSTRAINT "_pages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "textes_juridiques" ADD CONSTRAINT "textes_juridiques_fichier_id_documents_id_fk" FOREIGN KEY ("fichier_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "textes_juridiques_locales" ADD CONSTRAINT "textes_juridiques_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."textes_juridiques"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_textes_juridiques_v" ADD CONSTRAINT "_textes_juridiques_v_parent_id_textes_juridiques_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."textes_juridiques"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_textes_juridiques_v" ADD CONSTRAINT "_textes_juridiques_v_version_fichier_id_documents_id_fk" FOREIGN KEY ("version_fichier_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_textes_juridiques_v_locales" ADD CONSTRAINT "_textes_juridiques_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_textes_juridiques_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "liens_utiles_locales" ADD CONSTRAINT "liens_utiles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."liens_utiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "equipe" ADD CONSTRAINT "equipe_photo_id_medias_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."medias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "equipe_locales" ADD CONSTRAINT "equipe_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."equipe"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "chargeurs" ADD CONSTRAINT "chargeurs_filiere_id_filieres_id_fk" FOREIGN KEY ("filiere_id") REFERENCES "public"."filieres"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_chargeurs_v" ADD CONSTRAINT "_chargeurs_v_parent_id_chargeurs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."chargeurs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_chargeurs_v" ADD CONSTRAINT "_chargeurs_v_version_filiere_id_filieres_id_fk" FOREIGN KEY ("version_filiere_id") REFERENCES "public"."filieres"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "filieres_locales" ADD CONSTRAINT "filieres_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."filieres"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "jeux_de_donnees_locales" ADD CONSTRAINT "jeux_de_donnees_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."jeux_de_donnees"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_jeux_de_donnees_v" ADD CONSTRAINT "_jeux_de_donnees_v_parent_id_jeux_de_donnees_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."jeux_de_donnees"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_jeux_de_donnees_v_locales" ADD CONSTRAINT "_jeux_de_donnees_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_jeux_de_donnees_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "observations" ADD CONSTRAINT "observations_jeu_id_jeux_de_donnees_id_fk" FOREIGN KEY ("jeu_id") REFERENCES "public"."jeux_de_donnees"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "membres_sessions" ADD CONSTRAINT "membres_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."membres"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "utilisateurs_sessions" ADD CONSTRAINT "utilisateurs_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_publications_fk" FOREIGN KEY ("publications_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_actualites_fk" FOREIGN KEY ("actualites_id") REFERENCES "public"."actualites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_textes_juridiques_fk" FOREIGN KEY ("textes_juridiques_id") REFERENCES "public"."textes_juridiques"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_liens_utiles_fk" FOREIGN KEY ("liens_utiles_id") REFERENCES "public"."liens_utiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_equipe_fk" FOREIGN KEY ("equipe_id") REFERENCES "public"."equipe"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_chargeurs_fk" FOREIGN KEY ("chargeurs_id") REFERENCES "public"."chargeurs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_filieres_fk" FOREIGN KEY ("filieres_id") REFERENCES "public"."filieres"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_jeux_de_donnees_fk" FOREIGN KEY ("jeux_de_donnees_id") REFERENCES "public"."jeux_de_donnees"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_observations_fk" FOREIGN KEY ("observations_id") REFERENCES "public"."observations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_medias_fk" FOREIGN KEY ("medias_id") REFERENCES "public"."medias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_membres_fk" FOREIGN KEY ("membres_id") REFERENCES "public"."membres"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_utilisateurs_fk" FOREIGN KEY ("utilisateurs_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_membres_fk" FOREIGN KEY ("membres_id") REFERENCES "public"."membres"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_utilisateurs_fk" FOREIGN KEY ("utilisateurs_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "parametres_locales" ADD CONSTRAINT "parametres_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."parametres"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "publications_slug_idx" ON "publications" USING btree ("slug");
  CREATE INDEX "publications_fichier_idx" ON "publications" USING btree ("fichier_id");
  CREATE INDEX "publications_couverture_idx" ON "publications" USING btree ("couverture_id");
  CREATE INDEX "publications_updated_at_idx" ON "publications" USING btree ("updated_at");
  CREATE INDEX "publications_created_at_idx" ON "publications" USING btree ("created_at");
  CREATE INDEX "publications__status_idx" ON "publications" USING btree ("_status");
  CREATE UNIQUE INDEX "publications_locales_locale_parent_id_unique" ON "publications_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "publications_locales_parent_id_idx" ON "publications_locales" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_parent_idx" ON "_publications_v" USING btree ("parent_id");
  CREATE INDEX "_publications_v_version_version_slug_idx" ON "_publications_v" USING btree ("version_slug");
  CREATE INDEX "_publications_v_version_version_fichier_idx" ON "_publications_v" USING btree ("version_fichier_id");
  CREATE INDEX "_publications_v_version_version_couverture_idx" ON "_publications_v" USING btree ("version_couverture_id");
  CREATE INDEX "_publications_v_version_version_updated_at_idx" ON "_publications_v" USING btree ("version_updated_at");
  CREATE INDEX "_publications_v_version_version_created_at_idx" ON "_publications_v" USING btree ("version_created_at");
  CREATE INDEX "_publications_v_version_version__status_idx" ON "_publications_v" USING btree ("version__status");
  CREATE INDEX "_publications_v_created_at_idx" ON "_publications_v" USING btree ("created_at");
  CREATE INDEX "_publications_v_updated_at_idx" ON "_publications_v" USING btree ("updated_at");
  CREATE INDEX "_publications_v_snapshot_idx" ON "_publications_v" USING btree ("snapshot");
  CREATE INDEX "_publications_v_published_locale_idx" ON "_publications_v" USING btree ("published_locale");
  CREATE INDEX "_publications_v_latest_idx" ON "_publications_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_publications_v_locales_locale_parent_id_unique" ON "_publications_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_publications_v_locales_parent_id_idx" ON "_publications_v_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "actualites_slug_idx" ON "actualites" USING btree ("slug");
  CREATE INDEX "actualites_image_idx" ON "actualites" USING btree ("image_id");
  CREATE INDEX "actualites_updated_at_idx" ON "actualites" USING btree ("updated_at");
  CREATE INDEX "actualites_created_at_idx" ON "actualites" USING btree ("created_at");
  CREATE INDEX "actualites__status_idx" ON "actualites" USING btree ("_status");
  CREATE UNIQUE INDEX "actualites_locales_locale_parent_id_unique" ON "actualites_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "actualites_locales_parent_id_idx" ON "actualites_locales" USING btree ("_parent_id");
  CREATE INDEX "actualites_rels_order_idx" ON "actualites_rels" USING btree ("order");
  CREATE INDEX "actualites_rels_parent_idx" ON "actualites_rels" USING btree ("parent_id");
  CREATE INDEX "actualites_rels_path_idx" ON "actualites_rels" USING btree ("path");
  CREATE INDEX "actualites_rels_medias_id_idx" ON "actualites_rels" USING btree ("medias_id");
  CREATE INDEX "_actualites_v_parent_idx" ON "_actualites_v" USING btree ("parent_id");
  CREATE INDEX "_actualites_v_version_version_slug_idx" ON "_actualites_v" USING btree ("version_slug");
  CREATE INDEX "_actualites_v_version_version_image_idx" ON "_actualites_v" USING btree ("version_image_id");
  CREATE INDEX "_actualites_v_version_version_updated_at_idx" ON "_actualites_v" USING btree ("version_updated_at");
  CREATE INDEX "_actualites_v_version_version_created_at_idx" ON "_actualites_v" USING btree ("version_created_at");
  CREATE INDEX "_actualites_v_version_version__status_idx" ON "_actualites_v" USING btree ("version__status");
  CREATE INDEX "_actualites_v_created_at_idx" ON "_actualites_v" USING btree ("created_at");
  CREATE INDEX "_actualites_v_updated_at_idx" ON "_actualites_v" USING btree ("updated_at");
  CREATE INDEX "_actualites_v_snapshot_idx" ON "_actualites_v" USING btree ("snapshot");
  CREATE INDEX "_actualites_v_published_locale_idx" ON "_actualites_v" USING btree ("published_locale");
  CREATE INDEX "_actualites_v_latest_idx" ON "_actualites_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_actualites_v_locales_locale_parent_id_unique" ON "_actualites_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_actualites_v_locales_parent_id_idx" ON "_actualites_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_actualites_v_rels_order_idx" ON "_actualites_v_rels" USING btree ("order");
  CREATE INDEX "_actualites_v_rels_parent_idx" ON "_actualites_v_rels" USING btree ("parent_id");
  CREATE INDEX "_actualites_v_rels_path_idx" ON "_actualites_v_rels" USING btree ("path");
  CREATE INDEX "_actualites_v_rels_medias_id_idx" ON "_actualites_v_rels" USING btree ("medias_id");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE UNIQUE INDEX "pages_locales_locale_parent_id_unique" ON "pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_locales_parent_id_idx" ON "pages_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_snapshot_idx" ON "_pages_v" USING btree ("snapshot");
  CREATE INDEX "_pages_v_published_locale_idx" ON "_pages_v" USING btree ("published_locale");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_pages_v_locales_locale_parent_id_unique" ON "_pages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_locales_parent_id_idx" ON "_pages_v_locales" USING btree ("_parent_id");
  CREATE INDEX "textes_juridiques_fichier_idx" ON "textes_juridiques" USING btree ("fichier_id");
  CREATE INDEX "textes_juridiques_updated_at_idx" ON "textes_juridiques" USING btree ("updated_at");
  CREATE INDEX "textes_juridiques_created_at_idx" ON "textes_juridiques" USING btree ("created_at");
  CREATE INDEX "textes_juridiques__status_idx" ON "textes_juridiques" USING btree ("_status");
  CREATE UNIQUE INDEX "textes_juridiques_locales_locale_parent_id_unique" ON "textes_juridiques_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "textes_juridiques_locales_parent_id_idx" ON "textes_juridiques_locales" USING btree ("_parent_id");
  CREATE INDEX "_textes_juridiques_v_parent_idx" ON "_textes_juridiques_v" USING btree ("parent_id");
  CREATE INDEX "_textes_juridiques_v_version_version_fichier_idx" ON "_textes_juridiques_v" USING btree ("version_fichier_id");
  CREATE INDEX "_textes_juridiques_v_version_version_updated_at_idx" ON "_textes_juridiques_v" USING btree ("version_updated_at");
  CREATE INDEX "_textes_juridiques_v_version_version_created_at_idx" ON "_textes_juridiques_v" USING btree ("version_created_at");
  CREATE INDEX "_textes_juridiques_v_version_version__status_idx" ON "_textes_juridiques_v" USING btree ("version__status");
  CREATE INDEX "_textes_juridiques_v_created_at_idx" ON "_textes_juridiques_v" USING btree ("created_at");
  CREATE INDEX "_textes_juridiques_v_updated_at_idx" ON "_textes_juridiques_v" USING btree ("updated_at");
  CREATE INDEX "_textes_juridiques_v_snapshot_idx" ON "_textes_juridiques_v" USING btree ("snapshot");
  CREATE INDEX "_textes_juridiques_v_published_locale_idx" ON "_textes_juridiques_v" USING btree ("published_locale");
  CREATE INDEX "_textes_juridiques_v_latest_idx" ON "_textes_juridiques_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_textes_juridiques_v_locales_locale_parent_id_unique" ON "_textes_juridiques_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_textes_juridiques_v_locales_parent_id_idx" ON "_textes_juridiques_v_locales" USING btree ("_parent_id");
  CREATE INDEX "liens_utiles_updated_at_idx" ON "liens_utiles" USING btree ("updated_at");
  CREATE INDEX "liens_utiles_created_at_idx" ON "liens_utiles" USING btree ("created_at");
  CREATE UNIQUE INDEX "liens_utiles_locales_locale_parent_id_unique" ON "liens_utiles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "liens_utiles_locales_parent_id_idx" ON "liens_utiles_locales" USING btree ("_parent_id");
  CREATE INDEX "equipe_photo_idx" ON "equipe" USING btree ("photo_id");
  CREATE INDEX "equipe_updated_at_idx" ON "equipe" USING btree ("updated_at");
  CREATE INDEX "equipe_created_at_idx" ON "equipe" USING btree ("created_at");
  CREATE UNIQUE INDEX "equipe_locales_locale_parent_id_unique" ON "equipe_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "equipe_locales_parent_id_idx" ON "equipe_locales" USING btree ("_parent_id");
  CREATE INDEX "chargeurs_raison_sociale_idx" ON "chargeurs" USING btree ("raison_sociale");
  CREATE UNIQUE INDEX "chargeurs_slug_idx" ON "chargeurs" USING btree ("slug");
  CREATE INDEX "chargeurs_filiere_idx" ON "chargeurs" USING btree ("filiere_id");
  CREATE INDEX "chargeurs_ville_idx" ON "chargeurs" USING btree ("ville");
  CREATE INDEX "chargeurs_updated_at_idx" ON "chargeurs" USING btree ("updated_at");
  CREATE INDEX "chargeurs_created_at_idx" ON "chargeurs" USING btree ("created_at");
  CREATE INDEX "chargeurs__status_idx" ON "chargeurs" USING btree ("_status");
  CREATE INDEX "_chargeurs_v_parent_idx" ON "_chargeurs_v" USING btree ("parent_id");
  CREATE INDEX "_chargeurs_v_version_version_raison_sociale_idx" ON "_chargeurs_v" USING btree ("version_raison_sociale");
  CREATE INDEX "_chargeurs_v_version_version_slug_idx" ON "_chargeurs_v" USING btree ("version_slug");
  CREATE INDEX "_chargeurs_v_version_version_filiere_idx" ON "_chargeurs_v" USING btree ("version_filiere_id");
  CREATE INDEX "_chargeurs_v_version_version_ville_idx" ON "_chargeurs_v" USING btree ("version_ville");
  CREATE INDEX "_chargeurs_v_version_version_updated_at_idx" ON "_chargeurs_v" USING btree ("version_updated_at");
  CREATE INDEX "_chargeurs_v_version_version_created_at_idx" ON "_chargeurs_v" USING btree ("version_created_at");
  CREATE INDEX "_chargeurs_v_version_version__status_idx" ON "_chargeurs_v" USING btree ("version__status");
  CREATE INDEX "_chargeurs_v_created_at_idx" ON "_chargeurs_v" USING btree ("created_at");
  CREATE INDEX "_chargeurs_v_updated_at_idx" ON "_chargeurs_v" USING btree ("updated_at");
  CREATE INDEX "_chargeurs_v_snapshot_idx" ON "_chargeurs_v" USING btree ("snapshot");
  CREATE INDEX "_chargeurs_v_published_locale_idx" ON "_chargeurs_v" USING btree ("published_locale");
  CREATE INDEX "_chargeurs_v_latest_idx" ON "_chargeurs_v" USING btree ("latest");
  CREATE UNIQUE INDEX "filieres_slug_idx" ON "filieres" USING btree ("slug");
  CREATE INDEX "filieres_updated_at_idx" ON "filieres" USING btree ("updated_at");
  CREATE INDEX "filieres_created_at_idx" ON "filieres" USING btree ("created_at");
  CREATE UNIQUE INDEX "filieres_locales_locale_parent_id_unique" ON "filieres_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "filieres_locales_parent_id_idx" ON "filieres_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "jeux_de_donnees_slug_idx" ON "jeux_de_donnees" USING btree ("slug");
  CREATE INDEX "jeux_de_donnees_updated_at_idx" ON "jeux_de_donnees" USING btree ("updated_at");
  CREATE INDEX "jeux_de_donnees_created_at_idx" ON "jeux_de_donnees" USING btree ("created_at");
  CREATE INDEX "jeux_de_donnees__status_idx" ON "jeux_de_donnees" USING btree ("_status");
  CREATE UNIQUE INDEX "jeux_de_donnees_locales_locale_parent_id_unique" ON "jeux_de_donnees_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "jeux_de_donnees_locales_parent_id_idx" ON "jeux_de_donnees_locales" USING btree ("_parent_id");
  CREATE INDEX "_jeux_de_donnees_v_parent_idx" ON "_jeux_de_donnees_v" USING btree ("parent_id");
  CREATE INDEX "_jeux_de_donnees_v_version_version_slug_idx" ON "_jeux_de_donnees_v" USING btree ("version_slug");
  CREATE INDEX "_jeux_de_donnees_v_version_version_updated_at_idx" ON "_jeux_de_donnees_v" USING btree ("version_updated_at");
  CREATE INDEX "_jeux_de_donnees_v_version_version_created_at_idx" ON "_jeux_de_donnees_v" USING btree ("version_created_at");
  CREATE INDEX "_jeux_de_donnees_v_version_version__status_idx" ON "_jeux_de_donnees_v" USING btree ("version__status");
  CREATE INDEX "_jeux_de_donnees_v_created_at_idx" ON "_jeux_de_donnees_v" USING btree ("created_at");
  CREATE INDEX "_jeux_de_donnees_v_updated_at_idx" ON "_jeux_de_donnees_v" USING btree ("updated_at");
  CREATE INDEX "_jeux_de_donnees_v_snapshot_idx" ON "_jeux_de_donnees_v" USING btree ("snapshot");
  CREATE INDEX "_jeux_de_donnees_v_published_locale_idx" ON "_jeux_de_donnees_v" USING btree ("published_locale");
  CREATE INDEX "_jeux_de_donnees_v_latest_idx" ON "_jeux_de_donnees_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_jeux_de_donnees_v_locales_locale_parent_id_unique" ON "_jeux_de_donnees_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_jeux_de_donnees_v_locales_parent_id_idx" ON "_jeux_de_donnees_v_locales" USING btree ("_parent_id");
  CREATE INDEX "observations_jeu_idx" ON "observations" USING btree ("jeu_id");
  CREATE INDEX "observations_updated_at_idx" ON "observations" USING btree ("updated_at");
  CREATE INDEX "observations_created_at_idx" ON "observations" USING btree ("created_at");
  CREATE INDEX "medias_updated_at_idx" ON "medias" USING btree ("updated_at");
  CREATE INDEX "medias_created_at_idx" ON "medias" USING btree ("created_at");
  CREATE UNIQUE INDEX "medias_filename_idx" ON "medias" USING btree ("filename");
  CREATE INDEX "medias_sizes_vignette_sizes_vignette_filename_idx" ON "medias" USING btree ("sizes_vignette_filename");
  CREATE INDEX "medias_sizes_grande_sizes_grande_filename_idx" ON "medias" USING btree ("sizes_grande_filename");
  CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
  CREATE INDEX "membres_sessions_order_idx" ON "membres_sessions" USING btree ("_order");
  CREATE INDEX "membres_sessions_parent_id_idx" ON "membres_sessions" USING btree ("_parent_id");
  CREATE INDEX "membres_updated_at_idx" ON "membres" USING btree ("updated_at");
  CREATE INDEX "membres_created_at_idx" ON "membres" USING btree ("created_at");
  CREATE UNIQUE INDEX "membres_email_idx" ON "membres" USING btree ("email");
  CREATE INDEX "utilisateurs_sessions_order_idx" ON "utilisateurs_sessions" USING btree ("_order");
  CREATE INDEX "utilisateurs_sessions_parent_id_idx" ON "utilisateurs_sessions" USING btree ("_parent_id");
  CREATE INDEX "utilisateurs_updated_at_idx" ON "utilisateurs" USING btree ("updated_at");
  CREATE INDEX "utilisateurs_created_at_idx" ON "utilisateurs" USING btree ("created_at");
  CREATE UNIQUE INDEX "utilisateurs_email_idx" ON "utilisateurs" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_publications_id_idx" ON "payload_locked_documents_rels" USING btree ("publications_id");
  CREATE INDEX "payload_locked_documents_rels_actualites_id_idx" ON "payload_locked_documents_rels" USING btree ("actualites_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_textes_juridiques_id_idx" ON "payload_locked_documents_rels" USING btree ("textes_juridiques_id");
  CREATE INDEX "payload_locked_documents_rels_liens_utiles_id_idx" ON "payload_locked_documents_rels" USING btree ("liens_utiles_id");
  CREATE INDEX "payload_locked_documents_rels_equipe_id_idx" ON "payload_locked_documents_rels" USING btree ("equipe_id");
  CREATE INDEX "payload_locked_documents_rels_chargeurs_id_idx" ON "payload_locked_documents_rels" USING btree ("chargeurs_id");
  CREATE INDEX "payload_locked_documents_rels_filieres_id_idx" ON "payload_locked_documents_rels" USING btree ("filieres_id");
  CREATE INDEX "payload_locked_documents_rels_jeux_de_donnees_id_idx" ON "payload_locked_documents_rels" USING btree ("jeux_de_donnees_id");
  CREATE INDEX "payload_locked_documents_rels_observations_id_idx" ON "payload_locked_documents_rels" USING btree ("observations_id");
  CREATE INDEX "payload_locked_documents_rels_medias_id_idx" ON "payload_locked_documents_rels" USING btree ("medias_id");
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");
  CREATE INDEX "payload_locked_documents_rels_membres_id_idx" ON "payload_locked_documents_rels" USING btree ("membres_id");
  CREATE INDEX "payload_locked_documents_rels_utilisateurs_id_idx" ON "payload_locked_documents_rels" USING btree ("utilisateurs_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_membres_id_idx" ON "payload_preferences_rels" USING btree ("membres_id");
  CREATE INDEX "payload_preferences_rels_utilisateurs_id_idx" ON "payload_preferences_rels" USING btree ("utilisateurs_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE UNIQUE INDEX "parametres_locales_locale_parent_id_unique" ON "parametres_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "parametres_locales_parent_id_idx" ON "parametres_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "publications" CASCADE;
  DROP TABLE "publications_locales" CASCADE;
  DROP TABLE "_publications_v" CASCADE;
  DROP TABLE "_publications_v_locales" CASCADE;
  DROP TABLE "actualites" CASCADE;
  DROP TABLE "actualites_locales" CASCADE;
  DROP TABLE "actualites_rels" CASCADE;
  DROP TABLE "_actualites_v" CASCADE;
  DROP TABLE "_actualites_v_locales" CASCADE;
  DROP TABLE "_actualites_v_rels" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_locales" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_locales" CASCADE;
  DROP TABLE "textes_juridiques" CASCADE;
  DROP TABLE "textes_juridiques_locales" CASCADE;
  DROP TABLE "_textes_juridiques_v" CASCADE;
  DROP TABLE "_textes_juridiques_v_locales" CASCADE;
  DROP TABLE "liens_utiles" CASCADE;
  DROP TABLE "liens_utiles_locales" CASCADE;
  DROP TABLE "equipe" CASCADE;
  DROP TABLE "equipe_locales" CASCADE;
  DROP TABLE "chargeurs" CASCADE;
  DROP TABLE "_chargeurs_v" CASCADE;
  DROP TABLE "filieres" CASCADE;
  DROP TABLE "filieres_locales" CASCADE;
  DROP TABLE "jeux_de_donnees" CASCADE;
  DROP TABLE "jeux_de_donnees_locales" CASCADE;
  DROP TABLE "_jeux_de_donnees_v" CASCADE;
  DROP TABLE "_jeux_de_donnees_v_locales" CASCADE;
  DROP TABLE "observations" CASCADE;
  DROP TABLE "medias" CASCADE;
  DROP TABLE "documents" CASCADE;
  DROP TABLE "membres_sessions" CASCADE;
  DROP TABLE "membres" CASCADE;
  DROP TABLE "utilisateurs_sessions" CASCADE;
  DROP TABLE "utilisateurs" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "parametres" CASCADE;
  DROP TABLE "parametres_locales" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_publications_type";
  DROP TYPE "public"."enum_publications_mode";
  DROP TYPE "public"."enum_publications_status";
  DROP TYPE "public"."enum__publications_v_version_type";
  DROP TYPE "public"."enum__publications_v_version_mode";
  DROP TYPE "public"."enum__publications_v_version_status";
  DROP TYPE "public"."enum__publications_v_published_locale";
  DROP TYPE "public"."enum_actualites_status";
  DROP TYPE "public"."enum__actualites_v_version_status";
  DROP TYPE "public"."enum__actualites_v_published_locale";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum__pages_v_published_locale";
  DROP TYPE "public"."enum_textes_juridiques_nature";
  DROP TYPE "public"."enum_textes_juridiques_status";
  DROP TYPE "public"."enum__textes_juridiques_v_version_nature";
  DROP TYPE "public"."enum__textes_juridiques_v_version_status";
  DROP TYPE "public"."enum__textes_juridiques_v_published_locale";
  DROP TYPE "public"."enum_chargeurs_status";
  DROP TYPE "public"."enum__chargeurs_v_version_status";
  DROP TYPE "public"."enum__chargeurs_v_published_locale";
  DROP TYPE "public"."enum_jeux_de_donnees_frequence";
  DROP TYPE "public"."enum_jeux_de_donnees_mode";
  DROP TYPE "public"."enum_jeux_de_donnees_acces";
  DROP TYPE "public"."enum_jeux_de_donnees_graphique";
  DROP TYPE "public"."enum_jeux_de_donnees_status";
  DROP TYPE "public"."enum__jeux_de_donnees_v_version_frequence";
  DROP TYPE "public"."enum__jeux_de_donnees_v_version_mode";
  DROP TYPE "public"."enum__jeux_de_donnees_v_version_acces";
  DROP TYPE "public"."enum__jeux_de_donnees_v_version_graphique";
  DROP TYPE "public"."enum__jeux_de_donnees_v_version_status";
  DROP TYPE "public"."enum__jeux_de_donnees_v_published_locale";
  DROP TYPE "public"."enum_documents_acces";
  DROP TYPE "public"."enum_utilisateurs_role";`)
}
