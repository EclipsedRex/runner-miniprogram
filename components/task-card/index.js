import { avatarText, avatarColor } from '../../model/user';

Component({
  options: {
    addGlobalClass: true,
  },

  properties: {
    task: {
      type: Object,
      value: null,
      observer: 'onTaskChange',
    },
    /** 是否显示状态标签（订单页使用） */
    showStatus: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    publisherText: '',
    publisherColor: '#cccccc',
    publisherAvatar: '',
  },

  methods: {
    onTaskChange(task) {
      if (!task || !task.publisher) {
        this.setData({ publisherText: '', publisherColor: '#cccccc', publisherAvatar: '' });
        return;
      }
      this.setData({
        publisherText: avatarText(task.publisher),
        publisherColor: avatarColor(task.publisher.id),
        publisherAvatar: task.publisher.avatar || '',
      });
    },

    onTap() {
      if (!this.data.task) return;
      this.triggerEvent('click', { id: this.data.task.id });
    },
  },
});
