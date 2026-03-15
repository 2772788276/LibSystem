INSERT INTO `categories` (`name`, `sort`, `status`)
VALUES
  ('场地', 10, 1),
  ('设备', 20, 1),
  ('资料', 30, 1);

INSERT INTO `resources` (`category_id`, `name`, `type`, `description`, `stock`, `need_audit`, `status`)
VALUES
  (1, '第一教学楼-101 教室', '场地', '适合授课/自习，容纳 60 人。', 0, 1, 1),
  (2, '单反相机（佳能）', '设备', '仅用于教学/社团活动，需归还检查。', 5, 1, 1),
  (3, '校内开源课程资料（电子版）', '资料', '下载型资料，不占用库存。', 0, 0, 1);

INSERT INTO `admin_users` (`username`, `password_salt`, `password_hash`, `password_iterations`, `status`)
VALUES
  ('admin', '3b895d987533bec54ccd3dedd399ba11', 'c0620ed619f659942cd1d5c56efd811b50c48d7e07f7e61727a8d43e91273c61', 120000, 1);

