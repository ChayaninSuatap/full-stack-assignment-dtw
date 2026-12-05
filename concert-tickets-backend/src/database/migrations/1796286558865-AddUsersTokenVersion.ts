import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUsersTokenVersion1796286558865 implements MigrationInterface {
  name = 'AddUsersTokenVersion1796286558865';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "token_version" integer NOT NULL DEFAULT '0'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "token_version"`);
  }
}
