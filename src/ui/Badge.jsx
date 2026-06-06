// src/components/ui/RoleBadge.jsx

import { MdOutlinePerson, MdOutlineCamera } from 'react-icons/md';
import { HiOutlineShieldCheck } from 'react-icons/hi';

const ROLE_CONFIG = {
    USER: {
        label: 'User',
        Icon: MdOutlinePerson,
        style: { background: '#E6F1FB', color: '#0C447C' },
    },
    PHOTOGRAPHER: {
        label: 'Photographer',
        Icon: MdOutlineCamera,
        style: { background: '#E1F5EE', color: '#093561' },
    },
    ADMIN: {
        label: 'Admin',
        Icon: HiOutlineShieldCheck,
        style: { background: '#FAEEDA', color: '#633806' },
    },
    SUPER_ADMIN: {
        label: 'Super Admin',
        Icon: HiOutlineShieldCheck,
        style: { background: '#FAECE7', color: '#712B13' },
    },
};

const Badge = ({ role }) => {
    const config = ROLE_CONFIG[role];
    if (!config) return null;

    const { label, Icon, style } = config;

    return (
        <span style={{
            ...style,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 10px',
            borderRadius: '999px',
            fontSize: '12px',
            fontWeight: 500,
            whiteSpace: 'nowrap',
        }}>
            <Icon style={{ width: 13, height: 13 }} />
            {label}
        </span>
    );
};

export default Badge;