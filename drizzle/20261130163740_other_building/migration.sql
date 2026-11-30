-- Allows visitors to report a location outside the official list of buildings. Empty catalogs
-- are left for the seed script, and an existing slug (for example one an admin already created)
-- is never overwritten.
INSERT INTO `building` (`id`, `slug`, `name`, `short_name`, `sort_order`, `is_active`)
SELECT
	'01a22d51-aca3-7550-9c81-42ea1858b7f3',
	'other',
	'Otro lugar',
	'Otro lugar',
	(SELECT max(`sort_order`) + 1 FROM `building`),
	true
WHERE EXISTS (SELECT 1 FROM `building`)
ON CONFLICT (`slug`) DO NOTHING;
