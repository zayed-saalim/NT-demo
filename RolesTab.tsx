import React, { useState } from 'react';
import { PermissionResource, ResourcePermission } from '../../types/store';
import { useStore } from '../../context/StoreContext';

const RESOURCE_LABELS: Record<PermissionResource, string> = {
  overview: 'Overview',
  products: 'Products',
  categories: 'Categories',
  landing_pages: 'Landing Pages',
  orders: 'Orders',
  customers: 'Customers',
  delivery: 'Delivery Charges',
  coupons: 'Coupons & Offers',
  analytics: 'Reports & Analytics',
  roles: 'Roles & Permissions',
  tracking: 'Tracking & Events',
  website: 'Website & Footer',
  security: 'Security & Privacy',
};

const ACTIONS: Array<keyof ResourcePermission> = ['view', 'create', 'edit', 'delete'];

export const RolesTab: React.FC = () => {
  const { roles, activeRoleId, setActiveRoleId, saveRole, can } = useStore();
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0].id);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || roles[0];
  const canEdit = can('roles', 'edit');

  const togglePerm = (resource: PermissionResource, action: keyof ResourcePermission) => {
    if (!canEdit) return;
    const current = selectedRole.permissions[resource][action];
    saveRole({
      ...selectedRole,
      permissions: {
        ...selectedRole.permissions,
        [resource]: {
          ...selectedRole.permissions[resource],
          [action]: !current,
        },
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
          User Roles & Permissions
        </h1>
        <p className="text-sm text-[#616773] mt-1">
          Granular RBAC matrix demonstration. Switch the active role in the top header (or below) to preview restricted tabs live.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {roles.map((role) => (
          <div
            key={role.id}
            onClick={() => setSelectedRoleId(role.id)}
            className={`p-5 rounded-xl border cursor-pointer transition-colors space-y-3 ${
              selectedRole.id === role.id
                ? 'bg-[#17191D] text-white border-[#17191D]'
                : 'bg-white text-[#17191D] border-[#E5E8EC] hover:border-[#AEB5BF]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-semibold text-base">{role.name}</h2>
              {activeRoleId === role.id && (
                <span className="text-[11px] font-semibold text-[#7AA3FF]">Active</span>
              )}
            </div>
            <p className={`text-xs leading-relaxed ${selectedRole.id === role.id ? 'text-[#AEB5BF]' : 'text-[#616773]'}`}>
              {role.description}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveRoleId(role.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                selectedRole.id === role.id
                  ? 'bg-[#2864F0] text-white'
                  : 'bg-[#F4F5F6] text-[#17191D] hover:bg-[#17191D] hover:text-white'
              }`}
            >
              Test as {role.name}
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EC]">
          <h2 className="font-display font-semibold text-base text-[#17191D]">
            Permission Matrix — {selectedRole.name}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F5F6] text-[#616773] text-xs font-medium text-left">
              <tr>
                <th className="px-6 py-3">Resource</th>
                {ACTIONS.map((a) => (
                  <th key={a} className="px-6 py-3 text-center capitalize">{a}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F4]">
              {(Object.keys(RESOURCE_LABELS) as PermissionResource[]).map((res) => (
                <tr key={res} className="hover:bg-[#F9FAFB]">
                  <td className="px-6 py-3 font-medium text-[#17191D]">{RESOURCE_LABELS[res]}</td>
                  {ACTIONS.map((action) => (
                    <td key={action} className="px-6 py-3 text-center">
                      <input
                        type="checkbox"
                        disabled={!canEdit}
                        checked={selectedRole.permissions[res][action]}
                        onChange={() => togglePerm(res, action)}
                        className="w-4 h-4 accent-[#2864F0] cursor-pointer disabled:cursor-not-allowed"
                        aria-label={`${selectedRole.name} ${action} ${RESOURCE_LABELS[res]}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
