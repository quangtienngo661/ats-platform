import { UserRole } from '@ats-platform/database';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { OrganizationsController } from './organizations.controller';

describe('OrganizationsController', () => {
  it('lets only an organization admin update the company', () => {
    expect(
      Reflect.getMetadata(
        ROLES_KEY,
        OrganizationsController.prototype.updateMine,
      ),
    ).toEqual([UserRole.org_admin]);
  });
});
