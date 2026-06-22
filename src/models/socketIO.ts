const socketIOEvents = {
  event: {
    update: 'UPDATE_EVENT',
    create: 'INSERT_EVENT',
    delete: 'DELETE_EVENT',
  },
  item: {
    update: 'UPDATE_ITEM',
    create: 'INSERT_ITEM',
    delete: 'DELETE_ITEM',
  },
  transaction: {
    update: 'UPDATE_TRANSACTION',
    create: 'INSERT_TRANSACTION',
    delete: 'DELETE_TRANSACTION',
  },
  reservation: {
    update: 'UPDATE_RESERVATION',
    create: 'INSERT_RESERVATION',
    delete: 'DELETE_RESERVATION',
  },
  setting: {
    update: {
      emailText: 'UPDATE_EMAIL_TEXT',
    },
  },
  school: {
    update: 'UPDATE_SCHOOL',
    create: 'INSERT_SCHOOL',
    delete: 'DELETE_SCHOOL',
  },
  user: {
    update: 'UPDATE_USER',
    create: 'INSERT_USER',
    delete: 'DELETE_USER',
  },
};

export default socketIOEvents;
