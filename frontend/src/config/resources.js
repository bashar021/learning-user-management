// Declarative config: each entry becomes a sidebar link + a CRUD page.
// Grouped for the sidebar. `columns` drive the table, `fields` drive the form.

const dateCol = { key: 'createdAt', label: 'Created', type: 'date' };

export const resources = [
  {
    key: 'users',
    title: 'Users',
    singular: 'user',
    endpoint: '/users',
    icon: '👤',
    group: 'Identity',
    columns: [
      { key: 'email', label: 'Email' },
      { key: 'name', label: 'Name' },
      dateCol,
    ],
    fields: [
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'name', label: 'Name', type: 'text' },
    ],
  },
  {
    key: 'roles',
    title: 'Roles',
    singular: 'role',
    endpoint: '/roles',
    icon: '🛡️',
    group: 'Access Control',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' },
      dateCol,
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'text' },
    ],
  },
  {
    key: 'permissions',
    title: 'Permissions',
    singular: 'permission',
    endpoint: '/permissions',
    icon: '🔑',
    group: 'Access Control',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' },
      dateCol,
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'text' },
    ],
  },
  {
    key: 'policies',
    title: 'Policies',
    singular: 'policy',
    endpoint: '/policies',
    icon: '📜',
    group: 'Access Control',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'effect', label: 'Effect' },
      { key: 'description', label: 'Description' },
      dateCol,
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      {
        name: 'effect',
        label: 'Effect',
        type: 'select',
        options: ['allow', 'deny'],
      },
      { name: 'description', label: 'Description', type: 'text' },
    ],
  },
  {
    key: 'resource-types',
    title: 'Resource Types',
    singular: 'resource type',
    endpoint: '/resource-types',
    icon: '📦',
    group: 'Catalog',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' },
      dateCol,
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'text' },
    ],
  },
  {
    key: 'actions',
    title: 'Actions',
    singular: 'action',
    endpoint: '/actions',
    icon: '⚡',
    group: 'Catalog',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' },
      dateCol,
    ],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'text' },
    ],
  },
];

export const resourceByKey = Object.fromEntries(
  resources.map((r) => [r.key, r]),
);

// Sidebar groups in display order.
export const groups = resources.reduce((acc, r) => {
  if (!acc.includes(r.group)) acc.push(r.group);
  return acc;
}, []);
