import React, { useState } from 'react';
import { Button, Modal, Select, List, Avatar, message } from 'antd';
import { BsPersonCircle } from 'react-icons/bs';
import { UserAddOutlined, UserDeleteOutlined, UsergroupAddOutlined } from '@ant-design/icons';
import '../styles/GroupManagement.css';

const REACT_APP_BASE_URL  = process.env.REACT_APP_BASE_URL ;

const GroupManagement = ({ chat, user, userToken, onChatUpdate }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAvailableUsers = async () => {
    try {
      const response = await fetch(`${REACT_APP_BASE_URL }/api/users?fields=_id lastName firstName employeeId -attendance -performanceReviews`, {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      });

      if (!response.ok) throw new Error('Failed to fetch users');

      const data = await response.json();
      if (data?.status === 'success') {
        const filteredUsers = data.data.users.filter(u => 
          !chat?.users?.some(chatUser => chatUser._id === u._id)
        );
        setAvailableUsers(filteredUsers);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      message.error('Failed to fetch users');
    }
  };

  const handleGroupAction = async () => {
    if (!selectedUsers.length) {
      message.warning('Please select users first');
      return;
    }

    try {
      setLoading(true);
      let endpoint = '';
      let payload = {};

      switch (modalMode) {
        case 'addMember':
          endpoint = 'addToGroup';
          payload = { chatId: chat._id, users: selectedUsers };
          break;
        case 'removeMember':
          endpoint = 'removeFromGroup';
          payload = { chatId: chat._id, userId: selectedUsers[0] };
          break;
        case 'makeAdmin':
          endpoint = 'makeAdmin';
          payload = { chatId: chat._id, userId: selectedUsers[0] };
          break;
        default:
          throw new Error('Invalid action');
      }

      const response = await fetch(`${REACT_APP_BASE_URL }/api/chat/${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Action failed');

      const data = await response.json();
      if (data?.status === 'success') {
        message.success(data.message);
        onChatUpdate(data.data);
        setIsModalVisible(false);
        setSelectedUsers([]);
      } else {
        throw new Error(data?.message || 'Action failed');
      }
    } catch (error) {
      console.error('Error:', error);
      message.error(error.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  const renderModalContent = () => {
    if (modalMode === 'info') {
      return (
        <Modal
          title="Group Info"
          visible={isModalVisible}
          footer={null}
          onCancel={() => setIsModalVisible(false)}
        >
          <div className="group-info">
            <h4>{chat?.chatName}</h4>
            <p>{chat?.users?.length || 0} members</p>
            <List
              dataSource={chat?.users || []}
              renderItem={member => (
                <List.Item
                  actions={
                    chat?.createdBy === user?._id ? [
                      <Button 
                        type="text" 
                        danger
                        onClick={() => {
                          setSelectedUsers([member._id]);
                          setModalMode('removeMember');
                          handleGroupAction();
                        }}
                      >
                        Remove
                      </Button>,
                      !chat?.groupAdmins?.includes(member._id) && (
                        <Button
                          type="text"
                          onClick={() => {
                            setSelectedUsers([member._id]);
                            setModalMode('makeAdmin');
                            handleGroupAction();
                          }}
                        >
                          Make Admin
                        </Button>
                      )
                    ] : []
                  }
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        icon={<BsPersonCircle />}
                        src={member.profilePicture}
                      />
                    }
                    title={`${member.firstName} ${member.lastName}`}
                    description={chat?.groupAdmins?.includes(member._id) ? 'Admin' : 'Member'}
                  />
                </List.Item>
              )}
            />
          </div>
        </Modal>
      );
    }

    const title = {
      addMember: 'Add Members',
      removeMember: 'Remove Member',
      makeAdmin: 'Make Admin'
    }[modalMode];

    const placeholder = {
      addMember: 'Select users to add',
      removeMember: 'Select member to remove',
      makeAdmin: 'Select member to make admin'
    }[modalMode];

    const options = modalMode === 'addMember' 
      ? availableUsers
      : chat?.users?.filter(u => u._id !== user?._id);

    return (
      <Modal
        title={title}
        visible={isModalVisible}
        onOk={handleGroupAction}
        onCancel={() => {
          setIsModalVisible(false);
          setSelectedUsers([]);
        }}
        confirmLoading={loading}
      >
        <Select
          mode={modalMode === 'addMember' ? 'multiple' : undefined}
          style={{ width: '100%' }}
          placeholder={placeholder}
          onChange={value => setSelectedUsers(Array.isArray(value) ? value : [value])}
          value={selectedUsers}
        >
          {options?.map(user => (
            <Select.Option key={user._id} value={user._id}>
              {`${user.firstName} ${user.lastName}`}
            </Select.Option>
          ))}
        </Select>
      </Modal>
    );
  };

  const renderGroupActions = () => (
    <div className="group-actions" style={{ display: 'flex', gap: '8px' }}>
      <Button 
        type="text"
        icon={<UserAddOutlined />}
        onClick={() => {
          setModalMode('addMember');
          setIsModalVisible(true);
          fetchAvailableUsers();
        }}
      >
        Add
      </Button>
      <Button 
        type="text"
        icon={<UserDeleteOutlined />}
        onClick={() => {
          setModalMode('removeMember');
          setIsModalVisible(true);
        }}
      >
        Remove
      </Button>
      <Button 
        type="text"
        icon={<UsergroupAddOutlined />}
        onClick={() => {
          setModalMode('makeAdmin');
          setIsModalVisible(true);
        }}
      >
        Make Admin
      </Button>
      <Button 
        type="text"
        onClick={() => {
          setModalMode('info');
          setIsModalVisible(true);
        }}
      >
        Info
      </Button>
    </div>
  );

  return (
    <>
      {renderGroupActions()}
      {isModalVisible && renderModalContent()}
    </>
  );
};

export default GroupManagement;
