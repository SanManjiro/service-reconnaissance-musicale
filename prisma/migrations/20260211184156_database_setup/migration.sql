/*
  Warnings:

  - You are about to drop the `Admin` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Album` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AlbumSinger` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `BlackListAccessToken` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Category` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Download` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Favorite` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Genre` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Legend` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ListeningHistory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `LoginHistory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Notification` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OAuthAccount` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PasswordResetToken` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Playlist` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PlaylistTitle` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RefreshToken` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Singer` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Subscription` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Title` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TitleCategory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TwoFactorOTP` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserNotification` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `VerificationToken` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `recognizeHistory` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Admin" DROP CONSTRAINT "Admin_userId_fkey";

-- DropForeignKey
ALTER TABLE "AlbumSinger" DROP CONSTRAINT "AlbumSinger_SingerId_fkey";

-- DropForeignKey
ALTER TABLE "AlbumSinger" DROP CONSTRAINT "AlbumSinger_albumId_fkey";

-- DropForeignKey
ALTER TABLE "BlackListAccessToken" DROP CONSTRAINT "BlackListAccessToken_userId_fkey";

-- DropForeignKey
ALTER TABLE "Download" DROP CONSTRAINT "Download_titleId_fkey";

-- DropForeignKey
ALTER TABLE "Download" DROP CONSTRAINT "Download_userId_fkey";

-- DropForeignKey
ALTER TABLE "Favorite" DROP CONSTRAINT "Favorite_titleId_fkey";

-- DropForeignKey
ALTER TABLE "Favorite" DROP CONSTRAINT "Favorite_userId_fkey";

-- DropForeignKey
ALTER TABLE "Legend" DROP CONSTRAINT "Legend_singerId_fkey";

-- DropForeignKey
ALTER TABLE "ListeningHistory" DROP CONSTRAINT "ListeningHistory_titleId_fkey";

-- DropForeignKey
ALTER TABLE "ListeningHistory" DROP CONSTRAINT "ListeningHistory_userId_fkey";

-- DropForeignKey
ALTER TABLE "LoginHistory" DROP CONSTRAINT "LoginHistory_userId_fkey";

-- DropForeignKey
ALTER TABLE "OAuthAccount" DROP CONSTRAINT "OAuthAccount_userId_fkey";

-- DropForeignKey
ALTER TABLE "PasswordResetToken" DROP CONSTRAINT "PasswordResetToken_userId_fkey";

-- DropForeignKey
ALTER TABLE "Playlist" DROP CONSTRAINT "Playlist_userId_fkey";

-- DropForeignKey
ALTER TABLE "PlaylistTitle" DROP CONSTRAINT "PlaylistTitle_playlistId_fkey";

-- DropForeignKey
ALTER TABLE "PlaylistTitle" DROP CONSTRAINT "PlaylistTitle_titleId_fkey";

-- DropForeignKey
ALTER TABLE "RefreshToken" DROP CONSTRAINT "RefreshToken_userId_fkey";

-- DropForeignKey
ALTER TABLE "Singer" DROP CONSTRAINT "Singer_userId_fkey";

-- DropForeignKey
ALTER TABLE "Subscription" DROP CONSTRAINT "Subscription_SingerId_fkey";

-- DropForeignKey
ALTER TABLE "Subscription" DROP CONSTRAINT "Subscription_userId_fkey";

-- DropForeignKey
ALTER TABLE "Title" DROP CONSTRAINT "Title_albumId_fkey";

-- DropForeignKey
ALTER TABLE "Title" DROP CONSTRAINT "Title_genreId_fkey";

-- DropForeignKey
ALTER TABLE "TitleCategory" DROP CONSTRAINT "TitleCategory_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "TitleCategory" DROP CONSTRAINT "TitleCategory_titleId_fkey";

-- DropForeignKey
ALTER TABLE "TwoFactorOTP" DROP CONSTRAINT "TwoFactorOTP_userId_fkey";

-- DropForeignKey
ALTER TABLE "UserNotification" DROP CONSTRAINT "UserNotification_notificationId_fkey";

-- DropForeignKey
ALTER TABLE "UserNotification" DROP CONSTRAINT "UserNotification_userId_fkey";

-- DropForeignKey
ALTER TABLE "VerificationToken" DROP CONSTRAINT "VerificationToken_userId_fkey";

-- DropForeignKey
ALTER TABLE "recognizeHistory" DROP CONSTRAINT "recognizeHistory_userId_fkey";

-- DropTable
DROP TABLE "Admin";

-- DropTable
DROP TABLE "Album";

-- DropTable
DROP TABLE "AlbumSinger";

-- DropTable
DROP TABLE "BlackListAccessToken";

-- DropTable
DROP TABLE "Category";

-- DropTable
DROP TABLE "Download";

-- DropTable
DROP TABLE "Favorite";

-- DropTable
DROP TABLE "Genre";

-- DropTable
DROP TABLE "Legend";

-- DropTable
DROP TABLE "ListeningHistory";

-- DropTable
DROP TABLE "LoginHistory";

-- DropTable
DROP TABLE "Notification";

-- DropTable
DROP TABLE "OAuthAccount";

-- DropTable
DROP TABLE "PasswordResetToken";

-- DropTable
DROP TABLE "Playlist";

-- DropTable
DROP TABLE "PlaylistTitle";

-- DropTable
DROP TABLE "RefreshToken";

-- DropTable
DROP TABLE "Singer";

-- DropTable
DROP TABLE "Subscription";

-- DropTable
DROP TABLE "Title";

-- DropTable
DROP TABLE "TitleCategory";

-- DropTable
DROP TABLE "TwoFactorOTP";

-- DropTable
DROP TABLE "User";

-- DropTable
DROP TABLE "UserNotification";

-- DropTable
DROP TABLE "VerificationToken";

-- DropTable
DROP TABLE "recognizeHistory";

-- CreateTable
CREATE TABLE "RecognizedTrack" (
    "id" TEXT NOT NULL,
    "acrId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "artistName" TEXT NOT NULL,
    "albumName" TEXT,
    "label" TEXT,
    "releaseDate" TEXT,
    "genre" TEXT,
    "spotifyId" TEXT,
    "deezerId" TEXT,
    "youtubeId" TEXT,
    "artworkUrl" TEXT,
    "recognizedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "RecognizedTrack_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RecognizedTrack_acrId_key" ON "RecognizedTrack"("acrId");

-- CreateIndex
CREATE INDEX "RecognizedTrack_artistName_idx" ON "RecognizedTrack"("artistName");

-- CreateIndex
CREATE INDEX "RecognizedTrack_title_idx" ON "RecognizedTrack"("title");

-- CreateIndex
CREATE INDEX "RecognizedTrack_userId_idx" ON "RecognizedTrack"("userId");
