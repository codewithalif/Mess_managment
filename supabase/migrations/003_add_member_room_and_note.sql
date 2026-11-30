-- ============================================================
-- Migration 003: Add room_number and note to members table
-- Run this in Supabase SQL Editor
-- ============================================================

ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS room_number TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS note TEXT NOT NULL DEFAULT '';
