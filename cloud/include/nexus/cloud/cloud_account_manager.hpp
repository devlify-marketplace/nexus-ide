#ifndef NEXUS_CLOUD_ACCOUNT_MANAGER_HPP
#define NEXUS_CLOUD_ACCOUNT_MANAGER_HPP

#include <string>

namespace nexus::cloud {

enum class AccountType {
    COMMUNITY,
    PROFESSIONAL,
    ENTERPRISE,
    GUEST
};

struct CloudAccount {
    std::string accountId;
    std::string username;
    std::string email;
    AccountType type{AccountType::COMMUNITY};
    bool isLoggedIn{false};
};

class CloudAccountManager {
public:
    static CloudAccountManager& instance();

    CloudAccount login(const std::string& email,
                       const std::string& encryptedToken,
                       AccountType type = AccountType::COMMUNITY);
    bool logout(const std::string& accountId);
    CloudAccount guestAccount();

private:
    CloudAccountManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_CLOUD_ACCOUNT_MANAGER_HPP
