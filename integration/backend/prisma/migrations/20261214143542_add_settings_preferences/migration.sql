-- CreateTable
CREATE TABLE "appearance_preferences" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "theme" VARCHAR(20) NOT NULL DEFAULT 'LIGHT',
    "compact_mode" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "appearance_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_permissions" (
    "id" BIGSERIAL NOT NULL,
    "project_id" BIGINT NOT NULL,
    "allow_member_issue_creation" BOOLEAN NOT NULL DEFAULT true,
    "allow_member_issue_movement" BOOLEAN NOT NULL DEFAULT true,
    "allow_member_comments" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL,

    CONSTRAINT "project_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "appearance_preferences_user_id_key" ON "appearance_preferences"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_permissions_project_id_key" ON "project_permissions"("project_id");

-- AddForeignKey
ALTER TABLE "appearance_preferences" ADD CONSTRAINT "appearance_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_permissions" ADD CONSTRAINT "project_permissions_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
