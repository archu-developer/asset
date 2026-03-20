import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

const AdminGuard = ({ children }: { children: React.ReactNode }) => {
    const { user } = useSelector((state: RootState) => state.auth);

    if (user?.scope !== 'GLOBAL') {
        return <Navigate to="/branch/stock" replace />;
    }

    return <>{children}</>;
};

export default AdminGuard;
