function getProductFilterByRole(user) {
    if (!user) {
        return { approvalStatus: 'approved', isActive: true };
    }

    switch (user.role) {
        case 'admin':
            return {};
        case 'seller':
            return { sellerId: user._id };
        default:
            return { approvalStatus: 'approved', isActive: true };
    }
}

function hasAccessToProduct(product, user) {
    if (!user) {
        return product.isActive && product.approvalStatus === 'approved';
    }

    const isOwner = product.sellerId._id?.toString?.() === user._id.toString();
    const isAdmin = user.role === 'admin';

    if (isAdmin) return true;

    if (user.role === 'seller') {
        return isOwner;
    }

    return product.isActive && product.approvalStatus === 'approved';
}

module.exports = { getProductFilterByRole, hasAccessToProduct };
