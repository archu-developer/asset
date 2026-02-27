import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

const BranchGuard = ({ children }: { children: React.ReactNode }) => {
    const { user } = useSelector((state: RootState) => state.auth);

    if (user?.scope !== 'BRANCH') {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
};

export default BranchGuard;
