-- ============================================================
-- Migration 004: Add is_paid status to bazar table
-- Run this in Supabase SQL Editor
-- ============================================================

ALTER TABLE public.bazar
  ADD COLUMN IF NOT EXISTS is_paid BOOLEAN NOT NULL DEFAULT TRUE;
