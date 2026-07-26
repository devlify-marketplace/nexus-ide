#include "nexus/cloud/cloud_account_manager.hpp"

namespace nexus::cloud {

CloudAccountManager& CloudAccountManager::instance() {
    static CloudAccountManager inst;
    return inst;
}

CloudAccount CloudAccountManager::login(const std::string& email,
                                         const std::string& encryptedToken,
                                         AccountType type) {
    (void)encryptedToken;
    CloudAccount account;
    account.accountId   = "acc-" + email;
    account.username    = email.substr(0, email.find('@'));
    account.email       = email;
    account.type        = type;
    account.isLoggedIn  = true;
    return account;
}

bool CloudAccountManager::logout(const std::string& accountId) {
    (void)accountId;
    return true;
}

CloudAccount CloudAccountManager::guestAccount() {
    CloudAccount guest;
    guest.accountId  = "guest-local";
    guest.username   = "Guest";
    guest.email      = "";
    guest.type       = AccountType::GUEST;
    guest.isLoggedIn = false; // guest never authenticates remotely
    return guest;
}

} // namespace nexus::cloud
