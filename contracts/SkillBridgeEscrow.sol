// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title SkillBridgeEscrow
 * @dev Secure Escrow system for the SkillBridge AI-based freelance platform.
 * Ensures payment protection for both clients and freelancers.
 */
contract SkillBridgeEscrow {
    enum Status { PENDING, FUNDED, RELEASED, DISPUTED, REFUNDED }

    struct Project {
        address client;
        address freelancer;
        uint256 amount;
        Status status;
        uint256 createdAt;
    }

    mapping(uint256 => Project) public projects;
    address public admin;

    event ProjectFunded(uint256 indexed projectId, address indexed client, uint256 amount);
    event FundsReleased(uint256 indexed projectId, address indexed freelancer);
    event DisputeRaised(uint256 indexed projectId);
    event RefundIssued(uint256 indexed projectId, address indexed client);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /**
     * @dev Initialize and fund an escrow for a project.
     * @param _projectId Unique ID from the SkillBridge platform.
     * @param _freelancer Address of the freelancer to be paid.
     */
    function fundProject(uint256 _projectId, address _freelancer) external payable {
        require(msg.value > 0, "Funding amount must be greater than zero");
        require(projects[_projectId].client == address(0), "Project already exists");

        projects[_projectId] = Project({
            client: msg.sender,
            freelancer: _freelancer,
            amount: msg.value,
            status: Status.FUNDED,
            createdAt: block.timestamp
        });

        emit ProjectFunded(_projectId, msg.sender, msg.value);
    }

    /**
     * @dev Release funds to the freelancer once the job is verified.
     */
    function releaseFunds(uint256 _projectId) external {
        Project storage project = projects[_projectId];
        require(msg.sender == project.client || msg.sender == admin, "Unauthorised");
        require(project.status == Status.FUNDED, "Project not in funded state");

        project.status = Status.RELEASED;
        payable(project.freelancer).transfer(project.amount);

        emit FundsReleased(_projectId, project.freelancer);
    }

    /**
     * @dev Raise a dispute if the parties cannot agree.
     */
    function raiseDispute(uint256 _projectId) external {
        Project storage project = projects[_projectId];
        require(msg.sender == project.client || msg.sender == project.freelancer, "Unauthorised");
        require(project.status == Status.FUNDED, "Project not in funded state");

        project.status = Status.DISPUTED;
        emit DisputeRaised(_projectId);
    }

    /**
     * @dev Admin resolves a dispute and refunds the client.
     */
    function resolveAndRefund(uint256 _projectId) external onlyAdmin {
        Project storage project = projects[_projectId];
        require(project.status == Status.DISPUTED, "Project not in dispute");

        project.status = Status.REFUNDED;
        payable(project.client).transfer(project.amount);

        emit RefundIssued(_projectId, project.client);
    }
}
